import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

import { GlobalService } from '../../core/services/global.service';
import { EmpService } from '../services/emp.service';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css'],
  providers: [EmpService]
})
export class ProfileComponent implements OnInit {
  loading = false;
  ErrorMessage = '';
  Record: any = {};
  PhotoFailed = false;

  constructor(
    private router: Router,
    private ms: EmpService,
    private gs: GlobalService) {
  }

  ngOnInit() {
    this.GetProfile();
  }

  GetProfile() {
    this.ErrorMessage = '';
    this.Record = {};
    this.PhotoFailed = false;
    if (this.gs.isBlank(this.gs.globalVariables.emp_id)) {
      this.ErrorMessage = 'No employee is linked to this user';
      return;
    }
    this.loading = true;
    this.ms.GetProfile({ pkid: this.gs.globalVariables.emp_id })
      .subscribe(response => {
        this.loading = false;
        this.Record = response.record || {};
        if (this.Record.emp_image_name === undefined)
          this.LoadPhoto();
        else
          this.Record.emp_image_src = this.getImageUrl(this.Record.emp_image_name);
      },
        error => {
          this.loading = false;
          this.ErrorMessage = this.gs.getError(error);
        });
  }

  // Initials of first and last name e.g. SIVAPRASAD K R -> SR
  get Initials(): string {
    const parts = (this.Record.emp_name || '').trim().split(/\s+/).filter(p => p.length > 0);
    if (parts.length == 0)
      return '';
    if (parts.length == 1)
      return parts[0].charAt(0).toUpperCase();
    return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
  }

  Address(prefix: string): string {
    return [this.Record[prefix + '_address1'], this.Record[prefix + '_address2'], this.Record[prefix + '_address3']]
      .filter(a => a && a.toString().trim().length > 0)
      .join('\n');
  }

  // Same location the Employee master uses for the photo
  getImageUrl(_imgname: string) {
    if (this.gs.baseUrl.includes("localhost"))
      return "https://software.cargomar.in/resources/images/" + this.gs.globalVariables.comp_code.toLowerCase() + "/employee/" + _imgname;
    else
      return this.gs.baseUrl + "/resources/images/" + this.gs.globalVariables.comp_code.toLowerCase() + "/employee/" + _imgname;
  }

  // GetProfile did not return the photo name (older backend): read it the same way the Employee master does
  LoadPhoto() {
    this.ms.GetRecord({ pkid: this.gs.globalVariables.emp_id })
      .subscribe(response => {
        this.Record.emp_image_name = response.record.emp_image_name;
        this.Record.emp_image_src = this.getImageUrl(this.Record.emp_image_name);
      },
        error => {
          this.PhotoFailed = true;
        });
  }

  onPhotoError(event: Event) {
    const img = event.target as HTMLImageElement;
    if (img.src.indexOf('defaultphoto.png') >= 0)
      this.PhotoFailed = true;
    else
      img.src = this.getImageUrl('defaultphoto.png');
  }

  Back() {
    this.router.navigate(['home'], { replaceUrl: true });
  }
}
