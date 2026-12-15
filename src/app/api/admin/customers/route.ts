import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { UserModel } from '@/models/User';
import { isAdminRequest, unauthorizedResponse } from '@/lib/adminAuth';

export async function GET(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return unauthorizedResponse();
  }
  await connectDB();
  const customers = await UserModel.find()
    .select('-passwordHash')
    .sort({ createdAt: -1 })
    .lean();
  return NextResponse.json({ customers });
}
