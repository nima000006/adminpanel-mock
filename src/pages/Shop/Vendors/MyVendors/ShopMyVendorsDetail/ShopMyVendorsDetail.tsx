import { Alert } from "antd";

import { isMockMode } from "@infra/mock/mockMode";
import ShopAllVendorsDetail from "@pages/Shop/Vendors/AllVendors/ShopAllVendorsDetail/ShopAllVendorsDetail";

const ShopMyVendorsDetail = () =>
  isMockMode() ? (
    <ShopAllVendorsDetail />
  ) : (
    <Alert type="info" message="این بخش هنوز آماده نیست." />
  );

export default ShopMyVendorsDetail;
