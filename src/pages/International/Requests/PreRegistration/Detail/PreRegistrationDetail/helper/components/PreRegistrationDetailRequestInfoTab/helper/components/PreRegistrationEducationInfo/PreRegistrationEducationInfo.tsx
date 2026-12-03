import { Row } from "antd";

import CustomDivider from "@components/Renderers/CustomDivider/CustomDivider";
import { isMockMode } from "@infra/mock/mockMode";
import { getPreRegistrationSample } from "@infra/mock/preRegistrationFixtures";
import useQueryParams from "@infra/hooks/useQueryParams";
import SingleVerticalWithCol from "@components/Renderers/SingleVerticalWithCol/SingleVerticalWithCol";

const PreRegistrationEducationInfo = () => {
  const { params } = useQueryParams();
  const data = isMockMode() ? getPreRegistrationSample(Number(params?.id)) : undefined;
  return (
    <div>
      <CustomDivider text="اطلاعات تحصیلی پیشین متقاضی" />
      <Row gutter={[16, 16]}>
        <SingleVerticalWithCol label="مقطع تحصیلی" value={data?.lastDegree} />
        <SingleVerticalWithCol label="رشته تحصیلی" value={data?.lastField} />
        <SingleVerticalWithCol label="کشور محل تحصیل" value={data?.nationality} />
        <SingleVerticalWithCol label="موسسه / دانشگاه صادر کننده" value={data?.school} />
        <SingleVerticalWithCol label="معدل کل" value={data?.totalGrade} />
        <SingleVerticalWithCol label="معدل کتبی دیپلم" value={data?.diplomaGrade} />
      </Row>
    </div>
  );
};
export default PreRegistrationEducationInfo;
