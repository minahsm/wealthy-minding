import { NextResponse } from "next/server";
import prisma from "../../../lib/prisma.js";

export async function GET() {
  try {
    const customers = await prisma.customer.count();

    return NextResponse.json({
      success: true,
      message: "اتصال به دیتابیس موفق بود.",
      customersCount: customers,
    });
  } catch (error) {
    console.error("Database connection error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "اتصال به دیتابیس ناموفق بود.",
      },
      { status: 500 }
    );
  }
}