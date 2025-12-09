"use client";

import React, { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import {
  CheckCircle,
  Upload,
  MapPin,
  Building,
  FileText,
  Wifi,
  Shield,
} from "lucide-react";
import Link from "next/link";

const steps = [
  { id: 1, name: "Basic Information", icon: Building },
  { id: 2, name: "Location & Contact", icon: MapPin },
  { id: 3, name: "Infrastructure", icon: Wifi },
  { id: 4, name: "Registration Successful", icon: CheckCircle },
];

export default function SchoolOnboarding() {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    // Basic Information
    schoolName: "",
    schoolCode: "",
    schoolTypeId: "",
    boardAffiliationId: "",
    establishmentYear: "",
    principalName: "",
    principalContact: "",

    // Location & Contact
    address: "",
    district: "",
    taluka: "",
    village: "",
    pincode: "",
    latitude: "",
    longitude: "",
    contactNumber: "",
    email: "",

    // Infrastructure
    totalStudents: "",
    totalTeachers: "",
    totalStaff: "",
    classrooms: "",
    hasElectricity: "",
    hasInternet: "",
    internetSpeed: "",

    // Documents
    documents: {
      schoolRegistration: null,
      affiliationCertificate: null,
      principalId: null,
      buildingPermission: null,
    },
  });

  const [schoolTypes, setSchoolTypes] = useState<
    Array<{ id: string; name: string }>
  >([]);
  const [boardAffiliations, setBoardAffiliations] = useState<
    Array<{ id: string; name: string }>
  >([]);
  const [districts, setDistricts] = useState<Array<any>>([]);
  const [villages, setVillages] = useState<Array<any>>([]);
  const [loadingLookups, setLoadingLookups] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  function validateStep(step: number): boolean {
    const stepErrors: Record<string, string> = {};
    if (step === 1) {
      if (!formData.schoolName?.trim())
        stepErrors.schoolName = "School Name is required";
      if (!formData.schoolCode?.trim())
        stepErrors.schoolCode = "School Code is required";
      if (!formData.schoolTypeId?.trim())
        stepErrors.schoolTypeId = "School Type is required";
      if (!formData.boardAffiliationId?.trim())
        stepErrors.boardAffiliationId = "Board Affiliation is required";
      if (!formData.establishmentYear?.trim())
        stepErrors.establishmentYear = "Establishment Year is required";
      if (!formData.principalName?.trim())
        stepErrors.principalName = "Principal Name is required";
      if (!formData.principalContact?.trim())
        stepErrors.principalContact = "Principal Contact is required";
      if (
        formData.establishmentYear &&
        !/^\d{4}$/.test(String(formData.establishmentYear))
      ) {
        stepErrors.establishmentYear = "Enter a valid year (YYYY)";
      }
    }
    if (step === 2) {
      if (!formData.address?.trim()) stepErrors.address = "Address is required";
      if (!formData.district) stepErrors.district = "District is required";
      if (!formData.taluka?.trim()) stepErrors.taluka = "Taluka is required";
      if (!formData.village) stepErrors.village = "Village/City is required";
      if (!formData.pincode?.trim()) stepErrors.pincode = "Pincode is required";
      if (formData.pincode && !/^\d{6}$/.test(String(formData.pincode)))
        stepErrors.pincode = "Enter a valid 6-digit pincode";
      if (!formData.contactNumber?.trim())
        stepErrors.contactNumber = "School contact number is required";
      if (formData.email && !/^.+@.+\..+$/.test(String(formData.email)))
        stepErrors.email = "Enter a valid email";
      if (formData.latitude && isNaN(Number(formData.latitude)))
        stepErrors.latitude = "Latitude must be a number";
      if (formData.longitude && isNaN(Number(formData.longitude)))
        stepErrors.longitude = "Longitude must be a number";
    }
    if (step === 3) {
      const numericFields = [
        { key: "totalStudents", label: "Total Students" },
        { key: "totalTeachers", label: "Total Teachers" },
        { key: "totalStaff", label: "Total Support Staff" },
        { key: "classrooms", label: "Number of Classrooms" },
      ] as const;
      for (const f of numericFields) {
        const val = (formData as any)[f.key];
        if (!String(val || "").trim())
          stepErrors[f.key] = `${f.label} is required`;
        else if (isNaN(Number(val)) || Number(val) < 0)
          stepErrors[f.key] = `${f.label} must be a non-negative number`;
      }
      if (!formData.hasElectricity?.trim())
        stepErrors.hasElectricity = "Please select electricity availability";
      if (!formData.hasInternet?.trim())
        stepErrors.hasInternet = "Please select internet connectivity";
    }
    setErrors(stepErrors);
    return Object.keys(stepErrors).length === 0;
  }

  const progress = (currentStep / steps.length) * 100;

  const handleNext = () => {
    if (!validateStep(currentStep)) return;
    if (currentStep < steps.length) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  useEffect(() => {
    let cancelled = false;
    async function fetchLookups() {
      try {
        setLoadingLookups(true);
        const [typesRes, boardsRes, districtsRes] = await Promise.all([
          fetch(`/api/directus/items/School_Types?limit=-1&fields=id,name`, {
            cache: "no-store",
          }),
          fetch(
            `/api/directus/items/Board_Affiliation?limit=-1&fields=id,name`,
            { cache: "no-store" }
          ),
          fetch(`/api/directus/items/Districts?limit=-1`, {
            cache: "no-store",
          }),
        ]);
        let [typesBody, boardsBody, districtsBody] = await Promise.all([
          typesRes.json().catch(() => ({})),
          boardsRes.json().catch(() => ({})),
          districtsRes.json().catch(() => ({})),
        ]);
        // Retry boards with common alias if empty or error-like
        if (
          (!boardsBody?.data ||
            (Array.isArray(boardsBody?.data) &&
              boardsBody.data.length === 0)) &&
          !boardsRes.ok
        ) {
          const retry = await fetch(
            `/api/directus/items/Board_Affiliation?limit=-1&fields=id,name`,
            { cache: "no-store" }
          );
          boardsBody = await retry.json().catch(() => ({}));
        }
        if (!cancelled) {
          const types: Array<{ id: string; name: string }> =
            typesBody?.data || [];
          const boards: Array<{ id: string; name: string }> =
            boardsBody?.data || [];
          const dists: Array<any> = districtsBody?.data || [];

          // console.log("Fetched lookups:", { types, boards, dists });
          setSchoolTypes(types);
          setBoardAffiliations(boards);
          setDistricts(dists);
        }
      } catch (e: any) {
        if (!cancelled) setError(e?.message || "Failed to load options");
      } finally {
        if (!cancelled) setLoadingLookups(false);
      }
    }
    fetchLookups();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function fetchVillages() {
      if (!formData.district) {
        setVillages([]);
        return;
      }
      const filter = encodeURIComponent(
        JSON.stringify({ district: { _eq: formData.district } })
      );
      const res = await fetch(
        `/api/directus/items/Village_City?limit=-1&filter=${filter}&fields=id,name,district`,
        { cache: "no-store" }
      );
      const body = await res.json().catch(() => ({}));
      if (!cancelled) setVillages(body?.data || []);
    }
    fetchVillages();
    return () => {
      cancelled = true;
    };
  }, [formData.district]);

  const handleSubmit = async () => {
    setError(null);
    if (!validateStep(3)) {
      setCurrentStep(3);
      return;
    }
    // Basic validation
    if (
      !formData.schoolName ||
      !formData.schoolCode ||
      !formData.district ||
      !formData.address
    ) {
      setError(
        "Please fill required fields: School Name, School Code, Address, District."
      );
      return;
    }
    try {
      setSubmitting(true);
      // Map to Directus Schools schema field names
      const toNumber = (v: any) =>
        v === "" || v == null ? undefined : Number(v);
      const payload: Record<string, any> = {
        school_name: formData.schoolName,
        school_code: toNumber(formData.schoolCode) ?? formData.schoolCode,
        address: formData.address,
        taluka: formData.taluka,
        pincode: toNumber(formData.pincode),
        latitude: toNumber(formData.latitude),
        longitude: toNumber(formData.longitude),
        principal_name: formData.principalName,
        principal_contact_number: formData.principalContact,
        school_contact_number: formData.contactNumber,
        school_email: formData.email,
        establishment_year: toNumber(formData.establishmentYear),
        village_city: formData.village || null,
      };
      // District could be either id or district_id
      if (formData.district) {
        const found = districts.find(
          (d: any) =>
            String(d?.district_id ?? d?.id) === String(formData.district)
        );
        const districtId = found
          ? found.district_id ?? found.id
          : formData.district;
        payload["district_id"] = toNumber(districtId) ?? districtId;
      }
      if (formData.schoolTypeId) payload["school_type"] = formData.schoolTypeId;
      if (formData.boardAffiliationId)
        payload["board_affiliation"] = formData.boardAffiliationId;

      const res = await fetch("/api/directus/items/Schools", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        const serverErrors = Array.isArray(body?.errors) ? body.errors : [];
        const fields = serverErrors
          .map((e: any) => e?.extensions?.field || e?.message)
          .filter(Boolean);
        const detail = fields.length ? `: ${fields.join(", ")}` : "";
        const msg = body?.error || `Failed to submit (${res.status})${detail}`;
        throw new Error(msg);
      }
      setCurrentStep(4);
    } catch (e: any) {
      setError(e?.message || "Submission failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-yellow-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-6 py-8 w-full max-w-7xl pb-16">
        <div className="mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-[#fbac1b] to-amber-600 bg-clip-text text-transparent">
            School Onboarding
          </h1>
          <p className="text-gray-600 dark:text-gray-300 mt-2">
            Register your school in the PwDs Welfare Department Attendance
            System
          </p>
        </div>

        {/* Progress Bar */}
        <Card className="mb-6 border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Step {currentStep} of {steps.length}
              </span>
              <span className="text-sm text-gray-500 dark:text-gray-400">
                {Math.round(progress)}% Complete
              </span>
            </div>
            <Progress value={progress} className="mb-4" />
            <div className="flex justify-between space-x-4">
              {steps.map((step) => (
                <div
                  key={step.id}
                  className={`flex items-center gap-2 ${
                    step.id <= currentStep ? "text-[#fbac1b]" : "text-gray-400"
                  }`}
                >
                  <step.icon className="h-5 w-5" />
                  <span className="text-sm font-medium hidden sm:block">
                    {step.name}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Step Content */}
        <Card className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-gray-900 dark:text-white">
              {React.createElement(steps[currentStep - 1].icon, {
                className: "h-6 w-6 text-[#fbac1b]",
              })}
              {steps[currentStep - 1].name}
            </CardTitle>
            <CardDescription className="text-gray-600 dark:text-gray-300">
              {currentStep === 1 &&
                "Enter basic school information and administration details"}
              {currentStep === 2 &&
                "Provide school location and contact information"}
              {currentStep === 3 && "Share infrastructure and capacity details"}
              {currentStep === 4 && "Registration Successful"}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6 overflow-visible pb-6">
            {error && <div className="text-sm text-red-600">{error}</div>}
            {/* Step 1: Basic Information */}
            {currentStep === 1 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="schoolName">School Name *</Label>
                  <Input
                    id="schoolName"
                    value={formData.schoolName}
                    onChange={(e) =>
                      setFormData({ ...formData, schoolName: e.target.value })
                    }
                    placeholder="Enter school name"
                    aria-invalid={Boolean(errors.schoolName)}
                    className={errors.schoolName ? "border-red-500" : undefined}
                  />
                  {errors.schoolName && (
                    <p className="text-xs text-red-600">{errors.schoolName}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="schoolCode">School Code *</Label>
                  <Input
                    id="schoolCode"
                    value={formData.schoolCode}
                    onChange={(e) =>
                      setFormData({ ...formData, schoolCode: e.target.value })
                    }
                    placeholder="Enter unique school code"
                    aria-invalid={Boolean(errors.schoolCode)}
                    className={errors.schoolCode ? "border-red-500" : undefined}
                  />
                  {errors.schoolCode && (
                    <p className="text-xs text-red-600">{errors.schoolCode}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="schoolType">School Type *</Label>
                  <Select
                    value={formData.schoolTypeId}
                    onValueChange={(value) =>
                      setFormData({ ...formData, schoolTypeId: value })
                    }
                  >
                    <SelectTrigger
                      disabled={loadingLookups || schoolTypes.length === 0}
                    >
                      <SelectValue
                        placeholder={
                          loadingLookups ? "Loading..." : "Select school type"
                        }
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {Array.isArray(schoolTypes) &&
                        schoolTypes.map((t) => (
                          <SelectItem key={t.id} value={String(t.id)}>
                            {t.name}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                  {errors.schoolTypeId && (
                    <p className="text-xs text-red-600">
                      {errors.schoolTypeId}
                    </p>
                  )}
                  {!loadingLookups && schoolTypes.length === 0 && (
                    <p className="text-xs text-amber-600">
                      No school types available. Configure "School_Types" in
                      Directus or set a static API token.
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="boardAffiliation">Board Affiliation *</Label>
                  <Select
                    value={formData.boardAffiliationId}
                    onValueChange={(value) =>
                      setFormData({ ...formData, boardAffiliationId: value })
                    }
                  >
                    <SelectTrigger
                      disabled={
                        loadingLookups || boardAffiliations.length === 0
                      }
                    >
                      <SelectValue
                        placeholder={
                          loadingLookups ? "Loading..." : "Select board"
                        }
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {boardAffiliations.map((b) => (
                        <SelectItem key={b.id} value={String(b.id)}>
                          {b.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.boardAffiliationId && (
                    <p className="text-xs text-red-600">
                      {errors.boardAffiliationId}
                    </p>
                  )}
                  {!loadingLookups && boardAffiliations.length === 0 && (
                    <p className="text-xs text-amber-600">
                      No board affiliations available. Configure
                      "Board_Affiliations" in Directus or set a static API
                      token.
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="establishmentYear">
                    Establishment Year *
                  </Label>
                  <Input
                    id="establishmentYear"
                    type="number"
                    value={formData.establishmentYear}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        establishmentYear: e.target.value,
                      })
                    }
                    placeholder="YYYY"
                    aria-invalid={Boolean(errors.establishmentYear)}
                    className={
                      errors.establishmentYear ? "border-red-500" : undefined
                    }
                  />
                  {errors.establishmentYear && (
                    <p className="text-xs text-red-600">
                      {errors.establishmentYear}
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="principalName">Principal Name *</Label>
                  <Input
                    id="principalName"
                    value={formData.principalName}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        principalName: e.target.value,
                      })
                    }
                    placeholder="Enter principal's full name"
                    aria-invalid={Boolean(errors.principalName)}
                    className={
                      errors.principalName ? "border-red-500" : undefined
                    }
                  />
                  {errors.principalName && (
                    <p className="text-xs text-red-600">
                      {errors.principalName}
                    </p>
                  )}
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="principalContact">
                    Principal Contact Number *
                  </Label>
                  <Input
                    id="principalContact"
                    value={formData.principalContact}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        principalContact: e.target.value,
                      })
                    }
                    placeholder="Enter 10-digit mobile number"
                    aria-invalid={Boolean(errors.principalContact)}
                    className={
                      errors.principalContact ? "border-red-500" : undefined
                    }
                  />
                  {errors.principalContact && (
                    <p className="text-xs text-red-600">
                      {errors.principalContact}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Step 2: Location & Contact */}
            {currentStep === 2 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="address">Complete Address *</Label>
                  <Textarea
                    id="address"
                    value={formData.address}
                    onChange={(e) =>
                      setFormData({ ...formData, address: e.target.value })
                    }
                    placeholder="Enter complete school address"
                    rows={3}
                    aria-invalid={Boolean(errors.address)}
                    className={errors.address ? "border-red-500" : undefined}
                  />
                  {errors.address && (
                    <p className="text-xs text-red-600">{errors.address}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="district">District *</Label>
                  <Select
                    value={String(formData.district || "")}
                    onValueChange={(value) =>
                      setFormData({ ...formData, district: value })
                    }
                  >
                    <SelectTrigger
                      disabled={loadingLookups || districts.length === 0}
                    >
                      <SelectValue
                        placeholder={
                          loadingLookups ? "Loading..." : "Select district"
                        }
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {districts.map((d: any) => {
                        const id = String(d?.district_id ?? d?.id);
                        const name = d?.district_name || d?.name || id;
                        return (
                          <SelectItem key={id} value={id}>
                            {name}
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                  {errors.district && (
                    <p className="text-xs text-red-600">{errors.district}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="taluka">Taluka *</Label>
                  <Input
                    id="taluka"
                    value={formData.taluka}
                    onChange={(e) =>
                      setFormData({ ...formData, taluka: e.target.value })
                    }
                    placeholder="Enter taluka name"
                    aria-invalid={Boolean(errors.taluka)}
                    className={errors.taluka ? "border-red-500" : undefined}
                  />
                  {errors.taluka && (
                    <p className="text-xs text-red-600">{errors.taluka}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="village">Village/City *</Label>
                  <Select
                    value={String(formData.village || "")}
                    onValueChange={(value) =>
                      setFormData({ ...formData, village: value })
                    }
                  >
                    <SelectTrigger
                      disabled={!formData.district || villages.length === 0}
                    >
                      <SelectValue
                        placeholder={
                          !formData.district
                            ? "Select district first"
                            : "Select village/city"
                        }
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {villages.map((v: any) => (
                        <SelectItem key={String(v.id)} value={String(v.id)}>
                          {v.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.village && (
                    <p className="text-xs text-red-600">{errors.village}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="pincode">Pincode *</Label>
                  <Input
                    id="pincode"
                    value={formData.pincode}
                    onChange={(e) =>
                      setFormData({ ...formData, pincode: e.target.value })
                    }
                    placeholder="Enter 6-digit pincode"
                    aria-invalid={Boolean(errors.pincode)}
                    className={errors.pincode ? "border-red-500" : undefined}
                  />
                  {errors.pincode && (
                    <p className="text-xs text-red-600">{errors.pincode}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="latitude">Latitude</Label>
                  <Input
                    id="latitude"
                    value={formData.latitude}
                    onChange={(e) =>
                      setFormData({ ...formData, latitude: e.target.value })
                    }
                    placeholder="GPS Latitude"
                    aria-invalid={Boolean(errors.latitude)}
                    className={errors.latitude ? "border-red-500" : undefined}
                  />
                  {errors.latitude && (
                    <p className="text-xs text-red-600">{errors.latitude}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="longitude">Longitude</Label>
                  <Input
                    id="longitude"
                    value={formData.longitude}
                    onChange={(e) =>
                      setFormData({ ...formData, longitude: e.target.value })
                    }
                    placeholder="GPS Longitude"
                    aria-invalid={Boolean(errors.longitude)}
                    className={errors.longitude ? "border-red-500" : undefined}
                  />
                  {errors.longitude && (
                    <p className="text-xs text-red-600">{errors.longitude}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contactNumber">School Contact Number *</Label>
                  <Input
                    id="contactNumber"
                    value={formData.contactNumber}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        contactNumber: e.target.value,
                      })
                    }
                    placeholder="School landline/mobile number"
                    aria-invalid={Boolean(errors.contactNumber)}
                    className={
                      errors.contactNumber ? "border-red-500" : undefined
                    }
                  />
                  {errors.contactNumber && (
                    <p className="text-xs text-red-600">
                      {errors.contactNumber}
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">School Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    placeholder="school@example.com"
                    aria-invalid={Boolean(errors.email)}
                    className={errors.email ? "border-red-500" : undefined}
                  />
                  {errors.email && (
                    <p className="text-xs text-red-600">{errors.email}</p>
                  )}
                </div>
              </div>
            )}

            {/* Step 3: Infrastructure */}
            {currentStep === 3 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="totalStudents">Total Students *</Label>
                  <Input
                    id="totalStudents"
                    type="number"
                    value={formData.totalStudents}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        totalStudents: e.target.value,
                      })
                    }
                    placeholder="Current student count"
                    aria-invalid={Boolean(errors.totalStudents)}
                    className={
                      errors.totalStudents ? "border-red-500" : undefined
                    }
                  />
                  {errors.totalStudents && (
                    <p className="text-xs text-red-600">
                      {errors.totalStudents}
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="totalTeachers">Total Teachers *</Label>
                  <Input
                    id="totalTeachers"
                    type="number"
                    value={formData.totalTeachers}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        totalTeachers: e.target.value,
                      })
                    }
                    placeholder="Current teacher count"
                    aria-invalid={Boolean(errors.totalTeachers)}
                    className={
                      errors.totalTeachers ? "border-red-500" : undefined
                    }
                  />
                  {errors.totalTeachers && (
                    <p className="text-xs text-red-600">
                      {errors.totalTeachers}
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="totalStaff">Total Support Staff *</Label>
                  <Input
                    id="totalStaff"
                    type="number"
                    value={formData.totalStaff}
                    onChange={(e) =>
                      setFormData({ ...formData, totalStaff: e.target.value })
                    }
                    placeholder="Non-teaching staff count"
                    aria-invalid={Boolean(errors.totalStaff)}
                    className={errors.totalStaff ? "border-red-500" : undefined}
                  />
                  {errors.totalStaff && (
                    <p className="text-xs text-red-600">{errors.totalStaff}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="classrooms">Number of Classrooms *</Label>
                  <Input
                    id="classrooms"
                    type="number"
                    value={formData.classrooms}
                    onChange={(e) =>
                      setFormData({ ...formData, classrooms: e.target.value })
                    }
                    placeholder="Total classrooms"
                    aria-invalid={Boolean(errors.classrooms)}
                    className={errors.classrooms ? "border-red-500" : undefined}
                  />
                  {errors.classrooms && (
                    <p className="text-xs text-red-600">{errors.classrooms}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="hasElectricity">
                    Electricity Available *
                  </Label>
                  <Select
                    value={formData.hasElectricity}
                    onValueChange={(value) =>
                      setFormData({ ...formData, hasElectricity: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select option" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="yes">Yes - Regular Supply</SelectItem>
                      <SelectItem value="partial">
                        Partial - Irregular Supply
                      </SelectItem>
                      <SelectItem value="no">No</SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.hasElectricity && (
                    <p className="text-xs text-red-600">
                      {errors.hasElectricity}
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="hasInternet">Internet Connectivity *</Label>
                  <Select
                    value={formData.hasInternet}
                    onValueChange={(value) =>
                      setFormData({ ...formData, hasInternet: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select option" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="broadband">Broadband</SelectItem>
                      <SelectItem value="mobile">Mobile Data</SelectItem>
                      <SelectItem value="both">Both Available</SelectItem>
                      <SelectItem value="none">No Internet</SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.hasInternet && (
                    <p className="text-xs text-red-600">{errors.hasInternet}</p>
                  )}
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="internetSpeed">
                    Internet Speed (if available)
                  </Label>
                  <Input
                    id="internetSpeed"
                    value={formData.internetSpeed}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        internetSpeed: e.target.value,
                      })
                    }
                    placeholder="e.g., 10 Mbps"
                  />
                </div>
              </div>
            )}

            {/* Step 4: Success Page */}
            {currentStep === 4 && (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <CheckCircle className="h-16 w-16 text-green-500 mb-4" />
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                  Registration Completed!
                </h2>
                <p className="text-gray-600 dark:text-gray-300 max-w-md">
                  Your school has been successfully registered in the PwDs
                  Welfare Department Attendance System. You will receive a
                  confirmation email with further details.
                </p>
                <div className="mt-6">
                  <Link href="/schools">
                    <Button className="bg-[#fbac1b] hover:bg-[#fbac1b]/90 text-black">
                      Go to Schools Directory
                    </Button>
                  </Link>
                </div>
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex justify-between pt-6 border-t">
              <Button
                variant="outline"
                onClick={handlePrevious}
                disabled={currentStep === 1}
              >
                Previous
              </Button>
              {currentStep === 3 ? (
                <Button
                  onClick={handleSubmit}
                  disabled={submitting}
                  className="bg-[#fbac1b] hover:bg-[#fbac1b]/90 text-black"
                >
                  {submitting ? "Submitting..." : "Submit Registration"}
                </Button>
              ) : currentStep < 3 ? (
                <Button
                  onClick={handleNext}
                  className="bg-[#fbac1b] hover:bg-[#fbac1b]/90 text-black"
                >
                  Next Step
                </Button>
              ) : null}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
