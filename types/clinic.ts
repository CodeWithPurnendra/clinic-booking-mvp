export interface Doctor{
    id: number,
    name: string,
    specialty: string,
    experience_years: number,
    fee_kwd: string,
    avatar_initials: string;
}

export interface Appointment{
    id: number,
    doctor_id: number,
    patient_name: string,
    patient_phone: string,
    appointment_date: string,
    slot_time: string,
    status: 'Confirmed' | 'Waiting';
    doctor_name?: string;
}