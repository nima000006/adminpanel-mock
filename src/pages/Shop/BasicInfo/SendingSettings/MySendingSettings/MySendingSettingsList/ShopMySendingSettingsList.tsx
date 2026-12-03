import { Alert } from "antd";

import { isMockMode } from "@infra/mock/mockMode";
import ShopAllSendingSettingsList from "@pages/Shop/BasicInfo/SendingSettings/AllSendingSettings/AllSendingSettingsList/ShopAllSendingSettingsList";

const ShopMySendingSettingsList = () =>
  isMockMode() ? (
    <ShopAllSendingSettingsList />
  ) : (
    <Alert type="info" message="این بخش هنوز آماده نیست." />
  );

export default ShopMySendingSettingsList;
