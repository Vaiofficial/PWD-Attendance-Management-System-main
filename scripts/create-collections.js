// Script to create required collections in Directus
// Run with: node scripts/create-collections.js

const fetch = require('node-fetch');
const fs = require('fs');
const path = require('path');

// Load environment variables from .env.local
function loadEnvFile() {
  const envPath = path.join(process.cwd(), '.env.local');
  if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf8');
    const lines = envContent.split('\n');
    
    for (const line of lines) {
      const trimmedLine = line.trim();
      if (trimmedLine && !trimmedLine.startsWith('#')) {
        const [key, ...valueParts] = trimmedLine.split('=');
        const value = valueParts.join('=');
        if (key && value) {
          process.env[key] = value;
        }
      }
    }
    console.log('✅ Loaded environment variables from .env.local');
  } else {
    console.log('⚠️  .env.local file not found');
  }
}

// Load environment variables
loadEnvFile();

const DIRECTUS_URL = process.env.DIRECTUS_URL || 'http://183.82.117.36:8055';
const DIRECTUS_TOKEN = process.env.NEXT_PUBLIC_DIRECTUS_TOKEN;

// Simple collection schemas
const collections = {
  'sync_state': {
    "collection": "sync_state",
    "meta": {
      "collection": "sync_state",
      "icon": "settings",
      "note": "System sync state storage",
      "display_template": "{{key}}",
      "hidden": false,
      "singleton": false,
      "translations": [
        {
          "language": "en-US",
          "translation": "Sync States",
          "singular": "Sync State",
          "plural": "Sync States"
        }
      ]
    },
    "schema": {
      "key": {
        "field": "key",
        "type": "string",
        "meta": {
          "sort": 1,
          "interface": "input",
          "readonly": false,
          "hidden": false,
          "required": true,
          "options": {
            "iconLeft": "vpn_key"
          },
          "display": "raw",
          "display_options": null,
          "note": "Sync state key"
        },
        "schema": {
          "is_nullable": false,
          "is_unique": true,
          "numeric_precision": null,
          "numeric_scale": null
        }
      },
      "value": {
        "field": "value",
        "type": "string",
        "meta": {
          "sort": 2,
          "interface": "input",
          "readonly": false,
          "hidden": false,
          "required": false,
          "options": {
            "iconLeft": "text_fields"
          },
          "display": "raw",
          "display_options": null,
          "note": "Sync state value"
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
  'Checkin_CheckOut_Log': {
    "collection": "Checkin_CheckOut_Log",
    "meta": {
      "collection": "Checkin_CheckOut_Log",
      "icon": "login",
      "note": "TimeWatch punch data logs",
      "display_template": "{{device_userid}} - {{created_at}}",
      "hidden": false,
      "singleton": false,
      "translations": [
        {
          "language": "en-US",
          "translation": "Check-in/Check-out Logs",
          "singular": "Check-in/Check-out Log",
          "plural": "Check-in/Check-out Logs"
        }
      ]
    },
    "schema": {
      "device_userid": {
        "field": "device_userid",
        "type": "string",
        "meta": {
          "sort": 1,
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
          "sort": 2,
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
      "log_type": {
        "field": "log_type",
        "type": "integer",
        "meta": {
          "sort": 3,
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
          "sort": 4,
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

async function createCollections() {
  console.log('🚀 Creating required collections for TimeWatch integration...\n');
  
  if (!DIRECTUS_TOKEN) {
    console.log('❌ No Directus token found');
    console.log('💡 Make sure NEXT_PUBLIC_DIRECTUS_TOKEN is set in your .env.local file');
    return;
  }

  let successCount = 0;
  const totalCollections = Object.keys(collections).length;

  for (const [collectionName, schema] of Object.entries(collections)) {
    const success = await createCollection(collectionName, schema);
    if (success) successCount++;
  }

  console.log(`\n✨ Collection creation completed!`);
  console.log(`📊 Successfully created/verified: ${successCount}/${totalCollections} collections`);
  
  if (successCount === totalCollections) {
    console.log('\n🎉 All required collections are ready!');
    console.log('\n📋 Next steps:');
    console.log('1. Test the integration: node scripts/test-timewatch-final.js');
    console.log('2. Start the development server: npm run dev');
    console.log('3. Visit /attendance/timewatch to manage the sync');
  } else {
    console.log('\n⚠️  Some collections failed to create. Check the errors above.');
  }
}

createCollections().catch(console.error);
