import { Form } from "antd";

import { isMockMode } from "@infra/mock/mockMode";
import { preRegistrationReasons } from "@infra/mock/preRegistrationFixtures";
import CustomSelect from "@components/CustomInputs/CustomSelect/CustomSelect";

import { PreRegistrationDetailConfirmModalContentProps } from "./@types/@preRegistrationDetailConfirmModalContentProps";

const PreRegistrationDetailConfirmModalContent = ({
  form,
}: PreRegistrationDetailConfirmModalContentProps) => {
  //* ▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲ Main TSX ▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲ */
  return (
    <Form form={form}>
      <CustomSelect
        name="reason"
        placeholder="انتخاب کنید"
        options={isMockMode() ? preRegistrationReasons : []}
        form={form}
        label="دلیل تایید درخواست"
        // loading={}
      />
    </Form>
  );
};

export default PreRegistrationDetailConfirmModalContent;
