import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { GlobalService } from '../../core/services/global.service';
import { iCostFircRptModel, initialState } from '../models/costfircrpt';

@Injectable()
export class CostFircRptService {

  private screen_id = '';
  private screen_type = '';
  public state: iCostFircRptModel = { ...initialState };
 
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
      this.state.from_date = this.gs.defaultValues.lastmonthdate;
      this.state.to_date = this.gs.defaultValues.today;

      this.gs.appStates[this.screen_id] = this.state;
    }
  }

  CostFircList(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Report1/ReportList/CostFircList', SearchData, this.gs.headerparam2('authorized'));
  }

  CostFircDetList(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Report1/ReportList/CostFircDetList', SearchData, this.gs.headerparam2('authorized'));
  }

  CostFircSwiftList(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Report1/ReportList/CostFircSwiftList', SearchData, this.gs.headerparam2('authorized'));
  }
}

