import { Routes } from '@angular/router';
import { DoctorRegistration } from './forms/doctor-registration/doctor-registration';
import { DoctorLogin } from './forms/doctor-login/doctor-login';
import { DashboardComponent} from './home/dashboard/dashboard/dashboard';
//import {Visit} from './forms/visit/visit';
//import { Patient } from './home/dashboard/patient/patient';
import {List} from './reception/list/list';
import { CreatePatient} from './reception/add/add';

export const routes: Routes = [
    {
        path: 'register',
        component: DoctorRegistration,
        providers:[]
    },
    {
        path: '',
        component: DoctorLogin,
        providers:[]
    },
    {
        path: 'dashboard',
        component: DashboardComponent,
        providers:[]
    },

    {
        path: 'reception',
        component: List,
        providers:[]
    },
    {
        path: 'add-patient',
        component: CreatePatient,
        providers:[]
    }
    
    
];
