export type Pilot = {
  id: string
  firstName: string
  lastName: string
  birthDate: string
  status: "Jugend" | "Erw"
  group?: string
  address?: string
  country?: string
  club?: string
  federation?: string
  phone?: string
  email?: string
  createdAt: string
  updatedAt: string
}