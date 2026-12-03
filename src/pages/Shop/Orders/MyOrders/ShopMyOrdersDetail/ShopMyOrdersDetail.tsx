import { Alert } from "antd";

import { isMockMode } from "@infra/mock/mockMode";
import ShopAllOrdersDetail from "@pages/Shop/Orders/AllOrders/ShopAllOrdersDetail/ShopAllOrdersDetail";

const ShopMyOrdersDetail = () =>
  isMockMode() ? (
    <ShopAllOrdersDetail />
  ) : (
    <Alert type="info" message="این بخش هنوز آماده نیست." />
  );

export default ShopMyOrdersDetail;
