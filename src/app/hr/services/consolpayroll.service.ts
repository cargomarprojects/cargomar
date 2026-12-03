import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { GlobalService } from '../../core/services/global.service';
import { iConsolPayrollModel, initialState, initialStateConsolePayroll } from '../models/salarym';

@Injectable()
export class ConsolPayrollService {

  private screen_id = '';
  private screen_type = '';
  public state: iConsolPayrollModel = { ...initialStateConsolePayroll };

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
      this.state = { ...initialStateConsolePayroll };
      /// this.state.Initialized = false;
      this.state.fromdate = this.gs.defaultValues.today;
      this.state.todate = this.gs.defaultValues.today;
      this.state.branch_code = this.gs.globalVariables.branch_code;
      this.state.reporttype = 'FORMAT1';
      this.state.empstatus = 'BOTH';
      this.state.empregion = 'ALL';
      this.state.prtype = 'PAY ROLL'
      if (this.gs.defaultValues.today.trim() != "") {
        var tempdt = this.gs.defaultValues.today.split('-');
        this.state.salyear = +tempdt[0];
        this.state.salmonth = +tempdt[1];
      }
      this.gs.appStates[this.screen_id] = this.state;
    }
  }

  List(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Hr/ConsolPayroll/List', SearchData, this.gs.headerparam2('authorized'));
  }

  LoadDefault(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Hr/ConsolPayroll/LoadDefault', SearchData, this.gs.headerparam2('authorized'));
  }

}

