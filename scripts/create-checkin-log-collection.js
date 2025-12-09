#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const DIRECTUS_URL = process.env.DIRECTUS_URL || 'http://183.82.117.36:8055';
const DIRECTUS_TOKEN = process.env.DIRECTUS_STATIC_TOKEN || 'cUmaj67QtOM1GlYuP17QbO8-cy20ha';

async function createCollection() {
  try {
    console.log('🚀 Creating CheckIn_CheckOut_Log collection...');
    
    // Read the schema file
    const schemaPath = path.join(__dirname, '..', 'schemas', 'checkin-checkout-log.json');
    const schema = JSON.parse(fs.readFileSync(schemaPath, 'utf8'));
    
    console.log('📋 Schema loaded:', schema.collection);

    // Create collection
    const collectionResponse = await fetch(`${DIRECTUS_URL}/collections`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${DIRECTUS_TOKEN}`,
      },
      body: JSON.stringify({
        collection: schema.collection,
        meta: schema.meta,
      }),
    });

    if (!collectionResponse.ok) {
      const error = await collectionResponse.text();
      if (error.includes('already exists')) {
        console.log('✅ Collection already exists, updating...');
      } else {
        throw new Error(`Failed to create collection: ${collectionResponse.status} ${error}`);
      }
    } else {
      console.log('✅ Collection created successfully');
    }

    // Create fields
    console.log('🔧 Creating fields...');
    for (const [fieldName, fieldConfig] of Object.entries(schema.schema)) {
      console.log(`  - Creating field: ${fieldName}`);
      
      const fieldResponse = await fetch(`${DIRECTUS_URL}/fields/${schema.collection}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${DIRECTUS_TOKEN}`,
        },
        body: JSON.stringify({
          field: fieldConfig.field,
          type: fieldConfig.type,
          meta: fieldConfig.meta,
          schema: fieldConfig.schema,
        }),
      });

      if (!fieldResponse.ok) {
        const error = await fieldResponse.text();
        if (error.includes('already exists')) {
          console.log(`    ✅ Field ${fieldName} already exists`);
        } else {
          console.warn(`    ⚠️ Failed to create field ${fieldName}: ${fieldResponse.status} ${error}`);
        }
      } else {
        console.log(`    ✅ Field ${fieldName} created`);
      }
    }

    console.log('🎉 CheckIn_CheckOut_Log collection setup complete!');
    
    // Test the collection
    console.log('🧪 Testing collection access...');
    const testResponse = await fetch(`${DIRECTUS_URL}/items/Checkin_CheckOut_Log?limit=1`, {
      headers: {
        'Authorization': `Bearer ${DIRECTUS_TOKEN}`,
      },
    });
    
    if (testResponse.ok) {
      console.log('✅ Collection is accessible');
    } else {
      console.warn('⚠️ Collection access test failed:', testResponse.status);
    }

  } catch (error) {
    console.error('❌ Error creating collection:', error.message);
    process.exit(1);
  }
}

createCollection();
