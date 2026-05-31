require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./src/models/User');

const PASSWORD_DA_TESTARE = '123456789';

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connesso a MongoDB');

    const email = process.env.ADMIN_EMAIL;
    console.log(`🔍 Cerco utente con email: ${email}`);
    
    const user = await User.findOne({ email }).select('+password');
    
    if (!user) {
      console.log('❌ Utente NON trovato!');
      process.exit(1);
    }

    console.log('✅ Utente trovato:');
    console.log('   - Email:', user.email);
    console.log('   - Password hash:', user.password);

    console.log(`\n🧪 Test password "${PASSWORD_DA_TESTARE}":`);
    const directMatch = await bcrypt.compare(PASSWORD_DA_TESTARE, user.password);
    console.log('   bcrypt.compare →', directMatch ? '✅ MATCH' : '❌ NO MATCH');

    if (typeof user.matchPassword === 'function') {
      const methodMatch = await user.matchPassword(PASSWORD_DA_TESTARE);
      console.log('   user.matchPassword() →', methodMatch ? '✅ MATCH' : '❌ NO MATCH');
    }

    console.log('\n📋 Variabili .env:');
    console.log('   ADMIN_EMAIL:', JSON.stringify(process.env.ADMIN_EMAIL));
    console.log('   ADMIN_PASSWORD:', JSON.stringify(process.env.ADMIN_PASSWORD));
    console.log('   Lunghezza:', process.env.ADMIN_PASSWORD?.length);

    console.log(`\n🧪 Test password dal .env:`);
    const envMatch = await bcrypt.compare(process.env.ADMIN_PASSWORD, user.password);
    console.log('   bcrypt.compare →', envMatch ? '✅ MATCH' : '❌ NO MATCH');

    process.exit(0);
  } catch (err) {
    console.error('❌ Errore:', err.message);
    process.exit(1);
  }
})();