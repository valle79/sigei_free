import { Route } from 'react-router-dom'
import { ReportCardList } from '@/features/grades/pages/ReportCardList'
import { ReportCardForm } from '@/features/grades/pages/ReportCardForm'
import { ReportCardDetail } from '@/features/grades/pages/ReportCardDetail'

export const notesRoutes = (
  <>
    <Route path="BoletasNotas" element={<ReportCardList />} />
    <Route path="BoletasNotas/nueva" element={<ReportCardForm />} />
    <Route path="BoletasNotas/editar/:id" element={<ReportCardForm isEditing={true} />} />
    <Route path="BoletasNotas/:id" element={<ReportCardDetail />} />
  </>
)