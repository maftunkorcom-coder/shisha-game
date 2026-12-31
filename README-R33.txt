JM SPIN R33 — KUN FAOLI HISOBLASH
=================================
R31/R32 ishlab turgan repozitoriyiga yangilanish (to'liq o'yin emas).
1. Supabase SQL Editor'da alohida JM-SPIN-R33-KUN-FAOLI.sql faylini Run qiling.
   Oxirida "R33 KUN FAOLI INSTALLED" va gift_rpc_ready = true chiqishi kerak.
2. ZIP ichidagi kod/rasm fayllarini GitHub'dagi mavjud joylariga yuklang.
   Qolgan fayllarni o'chirmang. README-R33.txt GitHub'ga yuklanishi shart emas.
3. GitHub Pages yangilangach Telegram Mini App'ni to'liq yoping va qayta oching.
   Eski mijozlarni ham yangilang: R32 sovg'alari serverda hisoblanmaydi.

NIMA O'ZGARDI
- Kun faoli: 1 o'pish = 1 ball; boshqaga yuborilgan 1 katalog sovg'asi = 1 ball.
- 10 ta o'pishdan keyin reytingga kirish, kunlik TOP20, mavjud sovrinlar,
  kechagi natijalar va olingan sovrin belgilari saqlanadi.
- Bir sovg'a 3 yoki 100 Bon bo'lsa ham 1 ball; 3 odamga yuborilsa 3 ball.
- O'ziga yuborilgan sovg'a, oddiy smayl, Bon o'tkazmasi va musiqa
  sovg'a balliga kirmaydi. O'pish sovg'asi oluvchiga avvalgi o'pish
  statistikasini bir marta qo'shadi.
- Narx katalogdan tekshiriladi. Bon haqiqiy server balansidan faqat bir marta
  yechiladi. Takror so'rov bir xil UUID bilan yuboriladi.
- Balans yoki narx mos kelmasa, sovg'a yuborilmaydi va Bon yechilmaydi.
  Balans serverdan yangilansa, ekranda xabar ko'rinadi.
- Eski mahalliy sovg'a do'koni o'rniga hozirgi katalog ochiladi;
  🎁 yorlig'i saqlangan. Avatar orqali sovg'a tanlash o'zgarmagan.
- R32 muzli reyting va to'rtta tema fayllari o'zgarmagan.
- Baraban kiritilmagan.

MUHIM
- Oldingi sovg'alarning soni bazada saqlanmagan. Ularni Bon sarfidan
  aniq tiklab bo'lmaydi. Sovg'a ballari SQL o'rnatilgan vaqtdan boshlanadi;
  bugungi mavjud o'pishlarning R22 bazaviy hisobi o'chirilmaydi.
- O'tgan kunlarning natijalarini qayta hisoblamaydi. R22 dagi odatiy
  saqlash muddati va sovrin olish amallari o'zgarmagan.
- Boshqa to'lov yo'llari va umumiy o'pish statistikasi tizimi to'liq
  qayta yozilmagan; R33 mavjud o'pish hisoblagichidan foydalanadi.
- SQL Supabase'ga hali bajarilmagan. CSV orqali schema va funksiyalar,
  JS sintaksisi va test-server javoblari tekshirildi; jonli DB/Telegram
  sinovidan keyin haqiqiy ishlashini tasdiqlang.

SINOV
A: reytingga kirgan o'yinchida 10 o'pish va 0 yangi sovg'a bo'lsa, 10 ball.
B: 1 ta katalog sovg'asidan keyin 11 ball. Narx ballni o'zgartirmaydi.
C: 3 odamga yana bittadan sovg'a: 14 ball.
D: Balans yetmasa/narx o'zgarsa, ball va server yechimi qo'shilmasin.
