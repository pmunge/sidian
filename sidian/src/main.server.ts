import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent as App } from './app/app';
import { config } from './app/app.config.server';
import { ApplicationRef } from '@angular/core';


const bootstrap = ( context: any): Promise<ApplicationRef> => bootstrapApplication(App, config, context);

export default bootstrap;
