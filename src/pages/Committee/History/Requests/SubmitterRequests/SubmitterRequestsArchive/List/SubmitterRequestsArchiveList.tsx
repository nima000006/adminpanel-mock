import { Alert, List } from "antd";
import { Link } from "react-router";

import useTitle from "@infra/helpers/GeneralHelpers/useTitle/useTitle";
import { isMockMode } from "@infra/mock/mockMode";
import {
  COMMITTEE_HISTORY_REQUESTS_SUBMITTER_LIST_PAGE_ROUTE,
  COMMITTEE_HISTORY_REQUESTS_SUBMITTER_ARCHIVE_YEAR_PAGE_ROUTE,
} from "@infra/router/routes/committee";

const SubmitterRequestsArchiveList = () => {
  useTitle({ text: "آرشیو درخواست‌های ثبت‌کننده" });
  if (!isMockMode()) return <Alert type="info" message="آرشیو در دسترس نیست." />;
  return (
    <List
      header={
        <Link to={COMMITTEE_HISTORY_REQUESTS_SUBMITTER_LIST_PAGE_ROUTE}>
          بازگشت به درخواست‌ها
        </Link>
      }
      bordered
      dataSource={["۱۴۰۵"]}
      renderItem={(item) => (
        <List.Item>
          <Link to={COMMITTEE_HISTORY_REQUESTS_SUBMITTER_ARCHIVE_YEAR_PAGE_ROUTE}>
            پرونده‌های سال {item}
          </Link>
        </List.Item>
      )}
    />
  );
};

export default SubmitterRequestsArchiveList;
