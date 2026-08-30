require('dotenv').config();
const mongoose = require('mongoose');
const dns = require('dns');

try {
  dns.setServers(['8.8.8.8', '1.1.1.1', '8.8.4.4']);
} catch (e) {}

async function migrate() {
  console.log('Connecting to Local and Atlas MongoDB...');
  const localConn = await mongoose.createConnection('mongodb://localhost:27017/learnwise', {
    serverSelectionTimeoutMS: 5000
  }).asPromise();

  const remoteConn = await mongoose.createConnection(process.env.MONGODB_URI, {
    serverSelectionTimeoutMS: 20000
  }).asPromise();

  console.log('Connected to both databases successfully.');
  const collections = await localConn.db.listCollections().toArray();

  for (const col of collections) {
    const colName = col.name;
    console.log(`Migrating collection: ${colName}...`);
    const localCollection = localConn.db.collection(colName);
    const remoteCollection = remoteConn.db.collection(colName);

    const docs = await localCollection.find({}).toArray();
    if (docs.length > 0) {
      await remoteCollection.deleteMany({});
      await remoteCollection.insertMany(docs);
      console.log(`  ✓ Copied ${docs.length} documents into ${colName}`);
    } else {
      console.log(`  - ${colName} was empty, ensuring collection exists.`);
      await remoteConn.db.createCollection(colName).catch(() => {});
    }
  }

  console.log('\n--- Remote Database Verification ---');
  const remoteCollections = await remoteConn.db.listCollections().toArray();
  for (const col of remoteCollections) {
    const count = await remoteConn.db.collection(col.name).countDocuments();
    console.log(` - ${col.name}: ${count} docs`);
  }

  await localConn.close();
  await remoteConn.close();
  console.log('\nAll data successfully migrated to MongoDB Atlas!');
}

migrate().catch(err => {
  console.error('Migration failed:', err);
  process.exit(1);
});
