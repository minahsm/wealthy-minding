import { NextResponse } from "next/server";
import prisma from "../../../lib/prisma.js";

export async function POST(request) {
  try {
    const body = await request.json();

    const {
      firstName,
      lastName,
      phone,
      province,
      city,
    } = body;

    // بررسی اطلاعات ارسالی
    if (!firstName || !lastName || !phone || !province || !city) {
      return NextResponse.json(
        {
          success: false,
          message: "لطفاً تمام فیلدها را تکمیل کنید.",
        },
        { status: 400 }
      );
    }

    // ادامه ثبت مشتری را در مرحله بعد اضافه می‌کنیم.

    return NextResponse.json({
      success: true,
      message: "اطلاعات با موفقیت ارسال شد.",
    });

  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message: "خطایی در پردازش درخواست رخ داد.",
      },
      { status: 500 }
    );
  }
}