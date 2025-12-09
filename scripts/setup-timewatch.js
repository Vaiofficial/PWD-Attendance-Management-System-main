// Setup script for TimeWatch integration
// This script helps set up the required Directus collections

const fetch = require('node-fetch');

const DIRECTUS_URL = 'http://183.82.117.36:8055';
const DIRECTUS_TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjcyYzc4YTIxLWM0Y2YtNDdkMS04MDcwLTU5NGNhNGY1NjRmMSIsInJvbGUiOiJlMWI5ZDE3NC1hZGI0LTQ0NzMtYTc5NS02ZGEzMzAzYTYzNDQiLCJhcHBfYWNjZXNzIjp0cnVlLCJhZG1pbl9hY2Nlc3MiOnRydWUsImlhdCI6MTc1ODcxMTkyOCwiZXhwIjoxNzU4NzEyODI4LCJpc3MiOiJkaXJlY3R1cyJ9.dXp82U-c2BI75nBmEd3_EGFCEVj0fxdRa2TkX9M79xU';

// Collection schemas
const collections = {
  'Checkin_CheckOut_Log': {
    "collection": "Checkin_CheckOut_Log",
    "meta": {
      "collection": "Checkin_CheckOut_Log",
      "icon": "login",
      "note": "TimeWatch punch data logs for attendance tracking",
      "display_template": "{{log_id}} - {{device_userid}}",
      "hidden": false,
      "singleton": false,
      "translations": [
        {
          "language": "en-US",
          "translation": "Check-in/Check-out Logs",
          "singular": "Check-in/Check-out Log",
          "plural": "Check-in/Check-out Logs"
        }
      ],
      "archive_field": "status",
      "archive_app_filter": true,
      "archive_value": "archived",
      "unarchive_value": "draft",
      "sort_field": "created_at"
    },
    "schema": {
      "log_id": {
        "field": "log_id",
        "type": "string",
        "meta": {
          "sort": 1,
          "interface": "input",
          "readonly": true,
          "hidden": false,
          "required": false,
          "options": {
            "iconLeft": "fingerprint"
          },
          "display": "raw",
          "display_options": null,
          "note": "Unique log identifier"
        },
        "schema": {
          "is_nullable": true,
          "is_unique": true,
          "numeric_precision": null,
          "numeric_scale": null
        }
      },
      "device_userid": {
        "field": "device_userid",
        "type": "string",
        "meta": {
          "sort": 2,
          "interface": "input",
          "readonly": false,
          "hidden": false,
          "required": true,
          "options": {
            "iconLeft": "person"
          },
          "display": "raw",
          "display_options": null,
          "note": "Device user identifier"
        },
        "schema": {
          "is_nullable": false,
          "is_unique": false,
          "numeric_precision": null,
          "numeric_scale": null
        }
      },
      "created_at": {
        "field": "created_at",
        "type": "timestamp",
        "meta": {
          "sort": 3,
          "interface": "datetime",
          "readonly": false,
          "hidden": false,
          "required": true,
          "options": {
            "iconLeft": "schedule"
          },
          "display": "datetime",
          "display_options": {
            "relative": true
          },
          "note": "Punch time from TimeWatch device"
        },
        "schema": {
          "is_nullable": false,
          "is_unique": false,
          "numeric_precision": null,
          "numeric_scale": null
        }
      },
      "capture_method": {
        "field": "capture_method",
        "type": "string",
        "meta": {
          "sort": 4,
          "interface": "select-dropdown",
          "readonly": false,
          "hidden": false,
          "required": true,
          "options": {
            "choices": [
              { "text": "Face Recognition", "value": "face" },
              { "text": "Fingerprint", "value": "fingerprint" },
              { "text": "Card", "value": "card" },
              { "text": "Manual", "value": "manual" }
            ],
            "iconLeft": "security"
          },
          "display": "labels",
          "display_options": {
            "choices": [
              { "text": "Face Recognition", "value": "face", "foreground": "#FFFFFF", "background": "#2ECDA7" },
              { "text": "Fingerprint", "value": "fingerprint", "foreground": "#FFFFFF", "background": "#E35169" },
              { "text": "Card", "value": "card", "foreground": "#FFFFFF", "background": "#1E87F0" },
              { "text": "Manual", "value": "manual", "foreground": "#FFFFFF", "background": "#B0BEC5" }
            ]
          },
          "note": "Method used for verification"
        },
        "schema": {
          "is_nullable": false,
          "is_unique": false,
          "numeric_precision": null,
          "numeric_scale": null
        }
      },
      "log_type": {
        "field": "log_type",
        "type": "integer",
        "meta": {
          "sort": 5,
          "interface": "select-dropdown",
          "readonly": false,
          "hidden": false,
          "required": true,
          "options": {
            "choices": [
              { "text": "Check In", "value": 0 },
              { "text": "Check Out", "value": 1 }
            ],
            "iconLeft": "login"
          },
          "display": "labels",
          "display_options": {
            "choices": [
              { "text": "Check In", "value": 0, "foreground": "#FFFFFF", "background": "#4CAF50" },
              { "text": "Check Out", "value": 1, "foreground": "#FFFFFF", "background": "#F44336" }
            ]
          },
          "note": "Type of log entry (0=IN, 1=OUT)"
        },
        "schema": {
          "is_nullable": false,
          "is_unique": false,
          "numeric_precision": null,
          "numeric_scale": null
        }
      },
      "is_valid": {
        "field": "is_valid",
        "type": "boolean",
        "meta": {
          "sort": 6,
          "interface": "boolean",
          "readonly": false,
          "hidden": false,
          "required": true,
          "options": {
            "iconLeft": "check_circle"
          },
          "display": "boolean",
          "display_options": {
            "labelOn": "Valid",
            "labelOff": "Invalid"
          },
          "note": "Whether the log entry is valid"
        },
        "schema": {
          "is_nullable": false,
          "is_unique": false,
          "numeric_precision": null,
          "numeric_scale": null
        }
      },
      "raw_data": {
        "field": "raw_data",
        "type": "json",
        "meta": {
          "sort": 7,
          "interface": "input-code",
          "readonly": true,
          "hidden": false,
          "required": false,
          "options": {
            "language": "json",
            "iconLeft": "code"
          },
          "display": "raw",
          "display_options": null,
          "note": "Raw data from TimeWatch API"
        },
        "schema": {
          "is_nullable": true,
          "is_unique": false,
          "numeric_precision": null,
          "numeric_scale": null
        }
      }
    }
  },
  'device_user_mapping': {
    "collection": "device_user_mapping",
    "meta": {
      "collection": "device_user_mapping",
      "icon": "link",
      "note": "Mapping between TimeWatch user IDs and Directus device user IDs",
      "display_template": "{{timewatch_user_id}} -> {{device_userid}}",
      "hidden": false,
      "singleton": false,
      "translations": [
        {
          "language": "en-US",
          "translation": "Device User Mappings",
          "singular": "Device User Mapping",
          "plural": "Device User Mappings"
        }
      ],
      "archive_field": "status",
      "archive_app_filter": true,
      "archive_value": "archived",
      "unarchive_value": "active",
      "sort_field": "created_at"
    },
    "schema": {
      "timewatch_user_id": {
        "field": "timewatch_user_id",
        "type": "string",
        "meta": {
          "sort": 1,
          "interface": "input",
          "readonly": false,
          "hidden": false,
          "required": true,
          "options": {
            "iconLeft": "fingerprint"
          },
          "display": "raw",
          "display_options": null,
          "note": "User ID from TimeWatch device"
        },
        "schema": {
          "is_nullable": false,
          "is_unique": true,
          "numeric_precision": null,
          "numeric_scale": null
        }
      },
      "device_userid": {
        "field": "device_userid",
        "type": "string",
        "meta": {
          "sort": 2,
          "interface": "input",
          "readonly": false,
          "hidden": false,
          "required": true,
          "options": {
            "iconLeft": "person"
          },
          "display": "raw",
          "display_options": null,
          "note": "Device user ID in Directus system"
        },
        "schema": {
          "is_nullable": false,
          "is_unique": true,
          "numeric_precision": null,
          "numeric_scale": null
        }
      },
      "is_active": {
        "field": "is_active",
        "type": "boolean",
        "meta": {
          "sort": 3,
          "interface": "boolean",
          "readonly": false,
          "hidden": false,
          "required": true,
          "options": {
            "iconLeft": "check_circle"
          },
          "display": "boolean",
          "display_options": {
            "labelOn": "Active",
            "labelOff": "Inactive"
          },
          "note": "Whether the mapping is active"
        },
        "schema": {
          "is_nullable": false,
          "is_unique": false,
          "numeric_precision": null,
          "numeric_scale": null
        }
      }
    }
  }
};

async function createCollection(collectionName, schema) {
  console.log(`📝 Creating collection: ${collectionName}`);
  
  try {
    const response = await fetch(`${DIRECTUS_URL}/collections`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${DIRECTUS_TOKEN}`,
      },
      body: JSON.stringify(schema),
    });

    if (response.ok) {
      console.log(`✅ Collection ${collectionName} created successfully`);
      return true;
    } else {
      const error = await response.text();
      if (error.includes('already exists')) {
        console.log(`⚠️  Collection ${collectionName} already exists`);
        return true;
      } else {
        console.log(`❌ Failed to create collection ${collectionName}:`, error);
        return false;
      }
    }
  } catch (error) {
    console.log(`❌ Error creating collection ${collectionName}:`, error.message);
    return false;
  }
}

async function checkCollectionExists(collectionName) {
  try {
    const response = await fetch(`${DIRECTUS_URL}/collections/${collectionName}`, {
      headers: {
        'Authorization': `Bearer ${DIRECTUS_TOKEN}`,
      },
    });
    return response.ok;
  } catch (error) {
    return false;
  }
}

async function setupTimeWatch() {
  console.log('🚀 Setting up TimeWatch integration...\n');
  
  // Check if collections already exist
  for (const [collectionName, schema] of Object.entries(collections)) {
    const exists = await checkCollectionExists(collectionName);
    if (exists) {
      console.log(`✅ Collection ${collectionName} already exists`);
    } else {
      await createCollection(collectionName, schema);
    }
  }
  
  console.log('\n✨ Setup completed!');
  console.log('\n📋 Next steps:');
  console.log('1. Run the test script: node scripts/test-timewatch.js');
  console.log('2. Start the development server: npm run dev');
  console.log('3. Visit /attendance/timewatch to manage the sync');
  console.log('4. Create device user mappings in Directus');
  console.log('5. Start the sync scheduler to begin data collection');
}

setupTimeWatch().catch(console.error);
