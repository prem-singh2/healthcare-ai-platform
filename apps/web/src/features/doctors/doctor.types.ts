export type Doctor = {
  id: string;
  specialty: string;
  timezone: string;
  user: {
    firstName: string;
    lastName: string;
    isActive: boolean;
  };
};

export type UpdateDoctorStatusInput = {
  isActive: boolean;
};

export type UpdateDoctorStatusResponse = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: "DOCTOR";
  isActive: boolean;
};
