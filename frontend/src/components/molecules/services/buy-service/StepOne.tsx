import { ReactNode } from "react";
import Card from "../../../atoms/Card";

type Props = { children: ReactNode };

const StepOne = ({ children }: Props) => {
  return (
    <Card className="p-8 space-y-10 shadow-xl border-gray-200">{children}</Card>
  );
};

export default StepOne;
