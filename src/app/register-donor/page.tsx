import { PublicFooter, PublicHeader } from "@/components/PublicChrome";
import RegisterDonorForm from "./register-form";

export default function RegisterDonorPage() {
  return (
    <div>
      <PublicHeader />
      <RegisterDonorForm />
      <PublicFooter />
    </div>
  );
}
