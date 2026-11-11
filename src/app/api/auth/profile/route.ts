import { NextResponse } from "next/server";
import { getAuthenticatedCustomer } from "@/lib/auth";
import { updateCustomerProfile, updateCustomerAdminFields, saveOrUpdateAddress } from "@/lib/db";

export async function PUT(request: Request) {
  try {
    const customer = await getAuthenticatedCustomer();
    if (!customer) {
      return NextResponse.json({ error: "Unauthorized. Please log in." }, { status: 401 });
    }

    const body = await request.json();
    const { fullName, mobile, fullAddress, district, state, pinCode, marketingOptIn } = body;

    if (marketingOptIn !== undefined) {
      await updateCustomerAdminFields(customer.id, { marketingOptIn: Boolean(marketingOptIn) });
    }

    // Update customer personal info
    if (fullName || mobile) {
      const updates: { fullName?: string; mobile?: string } = {};
      if (fullName && typeof fullName === "string" && fullName.trim().length >= 2) {
        updates.fullName = fullName.trim();
      }
      if (mobile) {
        const mobileDigits = mobile.toString().replace(/\D/g, "");
        if (mobileDigits.length === 10 && /^[6-9]\d{9}$/.test(mobileDigits)) {
          updates.mobile = mobileDigits;
        }
      }
      await updateCustomerProfile(customer.id, updates);
    }

    // Update delivery address if provided
    let savedAddress = null;
    if (fullAddress && district && state && pinCode) {
      const pinDigits = pinCode.toString().replace(/\D/g, "");
      if (pinDigits.length === 6 && /^[1-9]\d{5}$/.test(pinDigits)) {
        savedAddress = await saveOrUpdateAddress(customer.id, {
          fullName: fullName?.trim() || customer.fullName,
          mobile: mobile?.toString().replace(/\D/g, "") || customer.mobile,
          fullAddress: fullAddress.trim(),
          district: district.trim(),
          state: state.trim(),
          pinCode: pinDigits,
          isDefault: true,
        });
      }
    }

    return NextResponse.json({
      success: true,
      message: "Profile and delivery address updated successfully.",
      savedAddress,
    });
  } catch (error) {
    console.error("Profile Update Error:", error);
    return NextResponse.json({ error: "Failed to update profile." }, { status: 500 });
  }
}

