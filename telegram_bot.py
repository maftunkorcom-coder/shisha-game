"""
Shisha O'yini — Telegram Bot (6-qadam)
GitHub Pages dagi WebApp ni ochadi va Supabase bilan ishlaydi.
O'rnatish: pip install aiogram aiohttp
"""
import asyncio
import os
from aiogram import Bot, Dispatcher, types
from aiogram.filters import CommandStart
from aiogram.types import InlineKeyboardMarkup, InlineKeyboardButton, WebAppInfo

# Tokenni environment variable dan oling (GitHub ga ochiq token yozmang!)
BOT_TOKEN = os.getenv("BOT_TOKEN", "BU_YERGA_BOT_TOKEN")
WEBAPP_URL = os.getenv("WEBAPP_URL", "https://maftunkorcom-coder.github.io/shisha-game/")

bot = Bot(token=BOT_TOKEN)
dp = Dispatcher()


@dp.message(CommandStart())
async def cmd_start(message: types.Message):
    kb = InlineKeyboardMarkup(
        inline_keyboard=[
            [
                InlineKeyboardButton(
                    text="🎮 Shisha O'yinini ochish",
                    web_app=WebAppInfo(url=WEBAPP_URL)
                )
            ]
        ]
    )
    await message.answer(
        f"Salom, {message.from_user.first_name}!\n"
        "O'yinni boshlash uchun pastdagi tugmani bosing 👇",
        reply_markup=kb
    )


async def main():
    print("Bot ishga tushdi...")
    await dp.start_polling(bot)


if __name__ == "__main__":
    asyncio.run(main())
