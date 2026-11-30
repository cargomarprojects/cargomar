import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { iPayRollModel, Salarym, initialState, initialStatePayroll } from '../models/salarym';
import { GlobalService } from '../../core/services/global.service';
import { Deductm } from '../models/deductm';

@Injectable()
export class PayRollService {

  private screen_id = '';
  private screen_type = '';
  public state: iPayRollModel = { ...initialStatePayroll };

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
      this.state = { ...initialStatePayroll };

      if (this.gs.defaultValues.today.trim() != "") {
        var tempdt = this.gs.defaultValues.today.split('-');
        this.state.salyear = +tempdt[0];
        this.state.salmonth = +tempdt[1];
      }
      this.state.empstatus = 'BOTH';
      this.state.searchstring = '';

      this.gs.appStates[this.screen_id] = this.state;
    }
  }

  List(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Hr/Payroll/List', SearchData, this.gs.headerparam2('authorized'));
  }

  GetRecord(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Hr/Payroll/GetRecord', SearchData, this.gs.headerparam2('authorized'));
  }

  Save(Record: Salarym) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Hr/Payroll/Save', Record, this.gs.headerparam2('authorized'));
  }

  LoadDefault(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Hr/Payroll/LoadDefault', SearchData, this.gs.headerparam2('authorized'));
  }

  Generate(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Hr/Payroll/Generate', SearchData, this.gs.headerparam2('authorized'));
  }
  DeleteRecord(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Hr/Payroll/DeleteRecord', SearchData, this.gs.headerparam2('authorized'));
  }

  PrintSalarySheet(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Hr/Payroll/PrintSalarySheet', SearchData, this.gs.headerparam2('authorized'));
  }


  PostPayRoll(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Costing/Posting/SavePayRoll', SearchData, this.gs.headerparam2('authorized'));
  }

  PostPFJV(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Costing/Posting/SavePFJV', SearchData, this.gs.headerparam2('authorized'));
  }

  PostLWFJV(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Costing/Posting/SaveLWFJV', SearchData, this.gs.headerparam2('authorized'));
  }

  UpdatePaymentDate(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Hr/Payroll/UpdatePaymentDate', SearchData, this.gs.headerparam2('authorized'));
  }
  DeductionList(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Hr/Deduction/DeductionList', SearchData, this.gs.headerparam2('authorized'));
  }

  UpdateDeduction(Record: Deductm) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Hr/Payroll/UpdateDeduction', Record, this.gs.headerparam2('authorized'));
  }

  PayslipDownload(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + "/api/Email/PayslipDownload", SearchData, this.gs.headerparam2('authorized'));
  }

}

