
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { GlobalService } from '../../core/services/global.service';
import { iSal_incentivemModel, sal_incentived, sal_incentivem, initialState } from '../models/sal_incentivem';

@Injectable()
export class SalIncentiveService {

  private screen_id = '';
  private screen_type = '';
  public state: iSal_incentivemModel = { ...initialState };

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
      this.state.Initialized = false;
      this.state.searchstring = '';

      this.gs.appStates[this.screen_id] = this.state;
    }
  }


  List(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Hr/Incentive/List', SearchData, this.gs.headerparam2('authorized'));
  }

  GetRecord(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Hr/Incentive/GetRecord', SearchData, this.gs.headerparam2('authorized'));
  }

  Save(Record: sal_incentivem) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Hr/Incentive/Save', Record, this.gs.headerparam2('authorized'));
  }

  UpdateRecord(Record: sal_incentived) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Hr/Incentive/UpdateRecord', Record, this.gs.headerparam2('authorized'));
  }

  Delete(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Hr/Incentive/Delete', SearchData, this.gs.headerparam2('authorized'));
  }

  PrintList(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Hr/Incentive/PrintList', SearchData, this.gs.headerparam2('authorized'));
  }

  LoadDefault(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Hr/Incentive/LoadDefault', SearchData, this.gs.headerparam2('authorized'));
  }

  PostIncentiveJV(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Costing/Posting/SaveIncentiveJV', SearchData, this.gs.headerparam2('authorized'));
  }
  
  PrintBrSummary(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Hr/Incentive/PrintBrSummary', SearchData, this.gs.headerparam2('authorized'));
  }

  UpdateHeaderRecord(Record: sal_incentivem) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Hr/Incentive/UpdateHeaderRecord', Record, this.gs.headerparam2('authorized'));
  }

  ReleasePosting(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Hr/Incentive/ReleasePosting', SearchData, this.gs.headerparam2('authorized'));
  }


}

