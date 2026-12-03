import { Row } from "antd";

import CustomDivider from "@components/Renderers/CustomDivider/CustomDivider";
import { isMockMode } from "@infra/mock/mockMode";
import { getPreRegistrationSample } from "@infra/mock/preRegistrationFixtures";
import useQueryParams from "@infra/hooks/useQueryParams";
import SingleVerticalWithCol from "@components/Renderers/SingleVerticalWithCol/SingleVerticalWithCol";

const PreRegistrationRequestApplicant = () => {
  const { params } = useQueryParams();
  const data = isMockMode() ? getPreRegistrationSample(Number(params?.id)) : undefined;
  return (
    <div>
      <CustomDivider text="درخواست متقاضی" />
      <Row gutter={[16, 16]}>
        <SingleVerticalWithCol label="مقطع درخواستی" value={data?.requestDegree} />
        <SingleVerticalWithCol label="رشته درخواستی" value={data?.requestField} />
        <SingleVerticalWithCol label="واحد درخواستی" value={data?.requestUnit} />
        <SingleVerticalWithCol
          label="ترم تحصیلی درخواستی"
          value={data?.requestSemester}
        />
      </Row>
    </div>
  );
};
export default PreRegistrationRequestApplicant;
