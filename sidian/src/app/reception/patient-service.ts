import { Injectable } from '@angular/core';
import { Observable} from 'rxjs';
import { HttpService } from '../services/http';

@Injectable({
  providedIn: 'root'
})
export class PatientService {
  constructor(private http: HttpService) {}

  getAllPatients():  Observable<any[]> {
    return this.http.get<any[]>('/patients');
  }
  getPatientById(id: number): Observable<any>{
    return this.http.get<any>(`/patients/${id}`);
  }
  registerPatient(payload: any): Observable<any>{
    return this.http.post<any>('/patients/register', payload);
  }
  updatePatient(id: number, payload: any): Observable<any>{
    return this.http.put<any>(`/patients/${id}`, payload);
  }
  deletePatient(id: number): Observable<any>{
    return this.http.delete<any>(`/patients/${id}`);
  }
  
}
