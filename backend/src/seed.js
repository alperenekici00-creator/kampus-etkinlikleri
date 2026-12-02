import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { config } from "dotenv";
import { User } from "./models/user-model.js";
import { Event } from "./models/event-model.js";
import { seedEvents } from "./data/seed-events.js";

config();

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error("HATA: MONGODB_URI .env dosyasında bulunamadı.");
  process.exit(1);
}

async function runSeed() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log("MongoDB bağlandı (Atlas) - Seed İşlemi Başlıyor");

    await Event.deleteMany({});
    await User.deleteMany({});
    console.log("Eski etkinlikler ve kullanıcılar temizlendi.");

    const passwordHash = await bcrypt.hash("gizli123", 10);
    const seedUser = await User.create({
      name: "Seed Kullanıcısı",
      email: "seed@ornek.com",
      passwordHash: passwordHash
    });
    console.log("Seed kullanıcısı oluşturuldu.");

    const eventsWithOwner = seedEvents.map(event => ({
      ...event,
      owner: seedUser._id
    }));

    await Event.insertMany(eventsWithOwner);
    console.log(`6 etkinlik ${seedUser.name} sahipliğinde eklendi.`);

    process.exit(0);
  } catch (err) {
    console.error("Seed sırasında hata oluştu:", err);
    process.exit(1);
  }
}

runSeed();
