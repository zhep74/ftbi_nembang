import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { url, action, data } = await req.json();

    if (!url) {
      return NextResponse.json(
        { success: false, error: "Google Apps Script Web App URL belum dikonfigurasi di Pengaturan." },
        { status: 400 }
      );
    }

    // Proxy the request to the Google Apps Script Web App
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ action, data }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      return NextResponse.json(
        { success: false, error: `Google Apps Script returned status ${response.status}: ${errorText}` },
        { status: response.status }
      );
    }

    const responseData = await response.json();
    return NextResponse.json(responseData);
  } catch (error: any) {
    console.error("Sync API Proxy Error:", error);
    return NextResponse.json(
      { 
        success: false, 
        error: `Gagal terhubung ke Google Sheets: ${error.message || "Pastikan URL benar dan Web App telah dideploy sebagai 'Anyone'."}` 
      },
      { status: 500 }
    );
  }
}
