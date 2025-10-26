# WearCast Frontend

AI destekli kıyafet önerisi web uygulamasının frontend kısmı.

## 🎨 Özellikler

- Modern ve responsive tasarım
- Kullanıcı kayıt ve giriş sistemi
- Chat tabanlı AI asistanı arayüzü
- Hava durumuna göre kıyafet önerileri
- Türkçe dil desteği

## 🛠️ Teknolojiler

- **HTML5** - Yapısal markup
- **CSS3** - Modern styling ve animasyonlar
- **Vanilla JavaScript** - İnteraktif özellikler
- **Supabase** - Veritabanı ve kimlik doğrulama
- **Fetch API** - Backend ile iletişim

## 🚀 Kurulum

1. Bu repo'yu klonlayın:
```bash
git clone <repo-url>
cd wearCast-frontend
```

2. Bir web sunucusunda barındırın (Live Server, Python HTTP server, vs.)

3. API anahtarlarını yapılandırın:
   - `app.js` dosyasında `SUPABASE_URL` ve `SUPABASE_API_KEY` değerlerini güncelleyin
   - Backend URL'lerini (`localhost:5000`) kendi backend sunucunuzla değiştirin

## 🔧 Yapılandırma

### Supabase Kurulumu

1. [Supabase](https://supabase.com) hesabı oluşturun
2. Yeni proje oluşturun
3. API anahtarlarınızı alın
4. `app.js` dosyasında güncelleyin:

```javascript
const SUPABASE_URL = 'YOUR_SUPABASE_URL_HERE';
const SUPABASE_API_KEY = 'YOUR_SUPABASE_API_KEY_HERE';
```

### Backend Bağlantısı

Backend sunucunuzun URL'ini `app.js` dosyasında güncelleyin:

```javascript
// Örnek: Kendi backend sunucunuz
const response = await fetch("https://your-backend.com/login", {
```

## 📁 Dosya Yapısı

```
frontend/
├── index.html          # Ana sayfa
├── signin.html         # Giriş sayfası
├── signup.html         # Kayıt sayfası
├── app.js             # Ana JavaScript dosyası
├── style.css          # CSS stilleri
└── README.md          # Bu dosya
```

## 🎯 Kullanım

1. Uygulamayı açın
2. Kayıt olun veya giriş yapın
3. Chat arayüzünde kıyafet önerisi isteyin
4. AI size hava durumuna göre öneriler sunacak

## 🔒 Güvenlik

- API anahtarları kodda hardcode edilmemelidir
- Production ortamında environment variables kullanın
- HTTPS kullanımını tercih edin

## 📱 Responsive Tasarım

Uygulama tüm cihazlarda çalışacak şekilde tasarlanmıştır:
- Desktop
- Tablet
- Mobile

## 🎨 Tasarım Özellikleri

- Modern gradient arka planlar
- Smooth animasyonlar
- Cloud efektleri
- Responsive grid layout
- Dark/Light tema desteği

## 🤝 Katkıda Bulunma

1. Fork yapın
2. Feature branch oluşturun (`git checkout -b feature/amazing-feature`)
3. Commit yapın (`git commit -m 'Add amazing feature'`)
4. Push yapın (`git push origin feature/amazing-feature`)
5. Pull Request oluşturun

## 📄 Lisans

Bu proje eğitim amaçlı geliştirilmiştir.

## 📞 İletişim

Sorularınız için issue açabilirsiniz.