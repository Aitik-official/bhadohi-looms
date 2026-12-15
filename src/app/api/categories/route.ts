import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { CategoryModel } from '@/models/Category';
import { CATEGORIES } from '@/data/catalog';

export async function GET() {
  try {
    await connectDB();
    const categories = await CategoryModel.find().sort({ homeOrder: 1, createdAt: 1 }).lean();
    return NextResponse.json({
      categories: categories.length > 0 ? categories : CATEGORIES,
    });
  } catch {
    return NextResponse.json({ categories: CATEGORIES });
  }
}
