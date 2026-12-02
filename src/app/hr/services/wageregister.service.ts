import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { HrReport, initialStateWageReg, iWageRegisterModel } from '../models/hrreport';
import { GlobalService } from '../../core/services/global.service';

@Injectable()
export class WageRegisterService {

  private screen_id = '';
  private screen_type = '';
  public state: iWageRegisterModel = { ...initialStateWageReg };

  constructor(
    private http2: HttpClient,
    private gs: GlobalService) {
  }

  public init(_screen_id: string, _screen_type: string) {
    this.screen_id = _screen_id;
    this.screen_type = _screen_type;
    this.loadState();
  }

  private loadState() {
    if (this.gs.appStates[this.screen_id])
      this.state = this.gs.appStates[this.screen_id];
    else {
      this.state = { ...initialStateWageReg };

      if (this.gs.defaultValues.today.trim() != "") {
        var tempdt = this.gs.defaultValues.today.split('-');
        this.state.salyear = +tempdt[0];
        this.state.salmonth = +tempdt[1];
      }
      this.state.reporttype = 'FORMAT1';
      this.state.empstatus = 'BOTH';
      this.state.searchstring = '';

      this.gs.appStates[this.screen_id] = this.state;
    }
  }

  List(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Hr/WageRegister/List', SearchData, this.gs.headerparam2('authorized'));
  }

  LoadDefault(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Hr/WageRegister/LoadDefault', SearchData, this.gs.headerparam2('authorized'));
  }

}

