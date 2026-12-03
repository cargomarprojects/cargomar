import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { GlobalService } from '../../core/services/global.service';
import { iAuditlogModel, initialState } from '../../report1/models/auditlog';

@Injectable()
export class AttendanceRegService {

  private screen_id = '';
  private screen_type = '';
  public state: iAuditlogModel = { ...initialState };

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
      this.state = { ...initialState };
      /// this.state.Initialized = false;
      this.state.attendancedate = this.gs.defaultValues.today;
      this.state.searchstring = '';
      this.state.sort_colname = 'log_date';
      this.state.branch_code = this.gs.globalVariables.branch_code;

      this.gs.appStates[this.screen_id] = this.state;
    }
  }

  List(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Hr/AttendanceReg/List', SearchData, this.gs.headerparam2('authorized'));
  }

  LoadDefault(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Hr/AttendanceReg/LoadDefault', SearchData, this.gs.headerparam2('authorized'));
  }

}

