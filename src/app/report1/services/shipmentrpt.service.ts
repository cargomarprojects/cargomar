import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { GlobalService } from '../../core/services/global.service';
import { iShipmentReportModel, initialState  } from '../models/shipmentreport';

@Injectable()
export class ShipmentRptService {

  private screen_id = '';
  private screen_type = '';
  public state: iShipmentReportModel = { ...initialState };
 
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

      if (this.gs.globalVariables.branch_code.endsWith("AF"))
          this.state.category = 'AIR EXPORT';
      else
          this.state.category = 'SEA EXPORT';

      this.state.from_date = this.gs.defaultValues.lastmonthdate;
      this.state.to_date = this.gs.defaultValues.today;

      this.gs.appStates[this.screen_id] = this.state;
    }
  }

  ShipmentReport(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Report1/ReportList/ShipmentReport', SearchData, this.gs.headerparam2('authorized'));
  }

}

