import { Alert, Tabs } from "antd";
import { Link } from "react-router";

import useTitle from "@infra/helpers/GeneralHelpers/useTitle/useTitle";
import { isMockMode } from "@infra/mock/mockMode";
import { COMMITTEE_HISTORY_REQUESTS_CONFIRMER__ARCHIVE_PAGE_ROUTE } from "@infra/router/routes/committee";

import {
  COMMITTEE_SUBMITTER_REQUESTS_ANSWERED_CODE,
  COMMITTEE_SUBMITTER_REQUESTS_REJECTED_CODE,
} from "../../../_shared/helper/RequestListUtil/RequestListUtil";
import CommitteeConfirmerList from "../../ConfirmerRequestsList/helper/components/CommitteeConfirmerSubmitList/CommitteeConfirmerList";

const ConfirmRequestsArchiveYear = () => {
  useTitle({ text: "آرشیو ۱۴۰۵ | تأییدکننده" });
  if (!isMockMode()) return <Alert type="info" message="آرشیو در دسترس نیست." />;
  return (
    <>
      <Link to={COMMITTEE_HISTORY_REQUESTS_CONFIRMER__ARCHIVE_PAGE_ROUTE}>
        بازگشت به سال‌های آرشیو
      </Link>
      <Tabs
        destroyOnHidden
        items={[
          {
            key: "answered",
            label: "پاسخ‌داده‌شده",
            children: (
              <CommitteeConfirmerList
                tableType={COMMITTEE_SUBMITTER_REQUESTS_ANSWERED_CODE}
              />
            ),
          },
          {
            key: "rejected",
            label: "ردشده",
            children: (
              <CommitteeConfirmerList
                tableType={COMMITTEE_SUBMITTER_REQUESTS_REJECTED_CODE}
              />
            ),
          },
        ]}
      />
    </>
  );
};

export default ConfirmRequestsArchiveYear;
