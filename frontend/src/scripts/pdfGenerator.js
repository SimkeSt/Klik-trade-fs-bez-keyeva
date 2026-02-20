import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import format from "./formatter";
import UbuntuRegularBase64 from "../assets/fonts/base64/UbuntuRegular.js";
import UbuntuBoldBase64 from "../assets/fonts/base64/UbuntuBold.js";
import logo from "../assets/img/klik-trade_logo_white_full.png";
import stamp from "../assets/img/klik-trade_stamp.png";

export async function generateTransactionHistoryPDF(user, transactions, languageData, locale, markGenerated) {
    function getCurrentDate() {
        const today = new Date();
    
        return `${today.getFullYear()}-${today.getMonth() + 1}-${today.getDate()}`;
    }
    
    // function getTotalProcessed() {
    //     let total = 0.0;

    //     transactions.forEach(transaction => {
    //         total += parseFloat(transaction.fields.ammount);
    //     });

    //     return total;
    // }

    const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: [210, 297],
    });

    pdf.addFileToVFS("Ubuntu-Regular.ttf", UbuntuRegularBase64);
    pdf.addFileToVFS("Ubuntu-Bold.ttf", UbuntuBoldBase64);
    pdf.addFont("Ubuntu-Regular.ttf", "Ubuntu-Regular", "normal");
    pdf.addFont("Ubuntu-Bold.ttf", "Ubuntu-Bold", "normal");

    pdf.addImage(logo, 10, 4, 36.4, 8);

    pdf.setDrawColor(173, 181, 189)
    pdf.line(10, 15, pdf.internal.pageSize.getWidth() - 10, 15);
  
    pdf.setFontSize(10);
    pdf.setFont("Ubuntu-Regular");
    pdf.setTextColor(82, 95, 127)
    pdf.text(user.username, 10, 20);
    pdf.text(user.email, pdf.internal.pageSize.getWidth() - 10, 20, { align: "right" });

    pdf.setTextColor(29, 37, 59)
    pdf.text(`${languageData.dates}: ${format.date(transactions[0].fields.paiddate, locale)} - ${format.date(transactions[transactions.length - 1].fields.paiddate, locale)}`, 10, 35);
    // pdf.text(`${languageData.totalProcessed}: $${getTotalProcessed()}`, 10, 40);

    pdf.setFont("Ubuntu-Bold");
    pdf.text(`${languageData.reportGenerated}: ${format.date(getCurrentDate(), locale)}`, pdf.internal.pageSize.getWidth() / 2, 60, { align: "center" });
    pdf.setFontSize(14);
    pdf.text(languageData.title, 10, 80);

    pdf.setFontSize(10);
    pdf.setFont("Ubuntu-Regular");

    autoTable(
        pdf,
        {
            margin: 10,
            startY: 85,
            head: [[
                languageData.table.id, 
                languageData.table.name,
                languageData.table.date, 
                languageData.table.amount
            ]],
            body: transactions.map(transaction => {
                return [
                    transaction.pk, 
                    languageData.plans[transaction.fields.duration], 
                    format.date(transaction.fields.paiddate, locale),
                    format.price(
                        transaction.fields.ammount,
                        {
                            code: transaction.fields.currenci,
                            rate: transaction.fields.currencyrate
                        },
                        locale
                    )
                ]
            }),
            theme: "striped",
            headStyles: {
                font: "Ubuntu-Bold",
                fillColor: [15, 173, 204]
            },
            styles: { 
                font: "Ubuntu-Regular",
                overflow: "linebreak",
            },
            columnStyles: {
                0: {
                    cellWidth: 50
                }
            }
        }
    );

    pdf.addImage(stamp, pdf.internal.pageSize.getWidth() - 40, pdf.internal.pageSize.getHeight() - 40, 32, 32);

    pdf.save("transaction_history.pdf");

    markGenerated();
}