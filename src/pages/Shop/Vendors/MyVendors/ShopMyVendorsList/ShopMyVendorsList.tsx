import { Alert } from "antd";

import { isMockMode } from "@infra/mock/mockMode";
import ShopAllVendorsList from "@pages/Shop/Vendors/AllVendors/ShopAllVendorsList/ShopAllVendorsList";

const ShopMyVendorsList = () =>
  isMockMode() ? (
    <ShopAllVendorsList />
  ) : (
    <Alert type="info" message="این بخش هنوز آماده نیست." />
  );

export default ShopMyVendorsList;
