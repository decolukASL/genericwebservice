import { useEffect, useState } from "react";
import { useLocale } from "next-intl";
import { callExecuteNonCred } from "@/dal/DataAccessLayer";

export default function ViewPaymentPanel() {


    
  return (
    <section className="space-y-2">
      <h3 className="text-lg font-semibold text-slate-900">View Payment1</h3>
      <p className="text-sm text-slate-600">
        Payment listing and details can be managed here.
      </p>


    </section>
  );
}
