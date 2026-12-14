import 'dotenv/config'
import mongoose from 'mongoose'
import dns from 'dns'
import config from '../config/config.js'
import User from '../server/models/user.model.js'

dns.setServers(['8.8.8.8'])
const email = process.argv[2]
const newPassword = process.argv[3]
if (!email || !newPassword) { console.error('Usage: node scripts/resetPassword.js EMAIL NEWPASSWORD'); process.exit(1) }

await mongoose.connect(config.mongoUri)
const user = await User.findOne({ email })
if (!user) { console.error('No user with that email'); process.exit(1) }
user.password = newPassword
await user.save()
console.log('Password updated for', email)
await mongoose.disconnect()