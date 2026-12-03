import { Alert } from "antd";

import { isMockMode } from "@infra/mock/mockMode";
import ShopAllOrdersList from "@pages/Shop/Orders/AllOrders/ShopAllOrdersList/ShopAllOrdersList";

const ShopMyOrdersList = () =>
  isMockMode() ? (
    <ShopAllOrdersList />
  ) : (
    <Alert type="info" message="این بخش هنوز آماده نیست." />
  );

export default ShopMyOrdersList;
