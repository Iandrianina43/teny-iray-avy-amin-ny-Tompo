import Link from "next/link";
import { LogoMark } from "@/components/Brand";

export default function NotFound() {
  return (
    <div className="panel" style={{ textAlign: "center", marginTop: 40 }}>
      <p style={{ margin: "4px 0 12px" }}>
        <LogoMark size={44} />
      </p>
      <p>
        <strong className="t-mg">Tsy hita ity pejy ity.</strong>
        <strong className="t-fr">Cette page n&apos;existe pas.</strong>
      </p>
      <p style={{ marginTop: 16 }}>
        <Link className="btn btn-primary" href="/" prefetch={false}>
          <span className="t-mg">Ny tenin&apos;ny andro anio</span>
          <span className="t-fr">Le verset du jour</span>
        </Link>
      </p>
    </div>
  );
}
