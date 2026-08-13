import { PublicFooter, PublicHeader } from "@/components/PublicChrome";
import HospitalRegisterForm from "./register-form";

export default function HospitalRegisterPage() {
  return (
    <div>
      <PublicHeader />
      <HospitalRegisterForm />
      <PublicFooter />
    </div>
  );
}
