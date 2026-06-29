import styles from "../admin.module.css";
import CouponManager from "@/components/admin/CouponManager";

export default async function CouponsPage() {
  return (
    <div>
      <div className={styles.pageHeader} style={{ marginBottom: '20px' }}>
        <h1>Coupon Management</h1>
      </div>
      
      <CouponManager />
    </div>
  );
}
