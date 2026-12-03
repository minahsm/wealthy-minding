import { NextResponse } from "next/server";
import prisma from "../../../../lib/prisma.js";
import crypto from "node:crypto";

export const runtime = "nodejs";

export async function POST(request) {
  try {
    // 1. دریافت اطلاعات درخواست
    const body = await request.json();

    const { phone } = body;

    // 2. بررسی شماره موبایل
    if (
      typeof phone !== "string" ||
      !/^09\d{9}$/.test(phone)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "شماره موبایل معتبر نیست.",
        },
        { status: 400 }
      );
    }

    // 3. بررسی وجود کلید محرمانه
    const secret = process.env.OTP_SECRET;

    if (!secret) {
      throw new Error("OTP_SECRET is not configured.");
    }

    // 4. محدودیت درخواست: حداکثر یک درخواست در هر 60 ثانیه
    const oneMinuteAgo = new Date(Date.now() - 60 * 1000);

    const recentChallenge = await prisma.otpChallenge.findFirst({
      where: {
        phone,
        createdAt: {
          gt: oneMinuteAgo,
        },
        consumedAt: null,
      },
    });

    if (recentChallenge) {
      return NextResponse.json(
        {
          success: false,
          message: "لطفاً کمی بعد دوباره درخواست بدهید.",
        },
        { status: 429 }
      );
    }

    // 5. محدودیت تعداد درخواست در 15 دقیقه
    const fifteenMinutesAgo = new Date(
      Date.now() - 15 * 60 * 1000
    );

    const requestCount = await prisma.otpChallenge.count({
      where: {
        phone,
        createdAt: {
          gt: fifteenMinutesAgo,
        },
      },
    });

    if (requestCount >= 5) {
      return NextResponse.json(
        {
          success: false,
          message: "تعداد درخواست‌ها بیش از حد مجاز است.",
        },
        { status: 429 }
      );
    }

    // 6. تولید کد شش‌رقمی
    const otp = crypto
      .randomInt(100000, 1000000)
      .toString();

    // 7. هش کردن کد با کلید محرمانه
    const codeHash = crypto
      .createHmac("sha256", secret)
      .update(otp)
      .digest("hex");

    // 8. تعیین زمان انقضای کد
    const expiresAt = new Date(
      Date.now() + 2 * 60 * 1000
    );

    // 9. ذخیره درخواست در دیتابیس
    await prisma.otpChallenge.create({
      data: {
        phone,
        codeHash,
        expiresAt,
      },
    });

    // 10. پاسخ به درخواست‌کننده
    return NextResponse.json(
      {
        success: true,
        message: "درخواست کد ثبت شد؛ ارسال پیامک هنوز فعال نیست.",
      },
      { status: 202 }
    );

  } catch (error) {
    console.error("OTP request error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "خطایی در پردازش درخواست رخ داد.",
      },
      { status: 500 }
    );
  }
}