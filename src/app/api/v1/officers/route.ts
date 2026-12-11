import { NextResponse } from 'next/server';
import { mockOfficers } from '@/lib/data';
export function GET(request: Request) {
  const district = new URL(request.url).searchParams.get('district')?.slice(0, 100).toLowerCase();
  return NextResponse.json({
    success: true,
    helpline: { name: 'Kisan Call Centre', phone: '18001801551', source: 'https://www.dackkms.gov.in/account/aboutus.aspx', verifiedOn: '2026-12-12', whatsappVerified: false },
    demonstrationContacts: mockOfficers.filter(officer => !district || officer.district.toLowerCase().includes(district)).map(officer => ({ id: officer.id, name: officer.name, title: officer.title, district: officer.district, demonstration: true })),
  });
}
