import { NextResponse } from 'next/server';
import pincodesData from '@/data/pincodes.json';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get('q')?.toLowerCase() || '';

  if (!query) {
    return NextResponse.json(pincodesData);
  }

  const filteredPincodes = pincodesData.filter((item) => {
    const areaLower = item.area.toLowerCase();
    return (
      item.pincode.toLowerCase().startsWith(query) ||
      areaLower.startsWith(query) ||
      areaLower.split(' ').some(word => word.startsWith(query))
    );
  });

  return NextResponse.json(filteredPincodes);
}
