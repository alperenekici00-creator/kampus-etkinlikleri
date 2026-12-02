import mongoose from "mongoose";
import { config } from "dotenv";
import { app } from "./app.js";

config();

if (!process.env.JWT_SECRET) {
  console.error("FATAL ERROR: JWT_SECRET ortam değişkeni bulunamadı. Sunucu durduruluyor.");
  process.exit(1);
}

const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error("HATA: MONGODB_URI .env dosyasında bulunamadı.");
  process.exit(1);
}

mongoose
  .connect(MONGODB_URI)
  .then(() => {
    console.log("MongoDB bağlandı (Atlas)");
    app.listen(PORT, () => {
      console.log(`API: http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("MongoDB bağlantı hatası:", err);
    process.exit(1);
  });
