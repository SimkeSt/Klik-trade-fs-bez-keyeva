import React, { useEffect, useState } from "react";
import axios, { useRequestConfig, errorHandler } from "../../../../axiosConfig";
import { useSelector } from "react-redux";
import { useLanguage } from "../../../../reducers/app";
import format from "../../../../scripts/formatter";
import * as XLSX from "xlsx";

import SpinnerLoader from "../../../../components/SpinnerLoader";

import {
    ButtonGroup,
    Button,
    ButtonDropdown,
    DropdownToggle,
    DropdownMenu,
    DropdownItem,
    Input
} from "reactstrap";

import { BsPencil, BsTrash, BsGem } from "react-icons/bs";

const DURATIONS = Array.from({ length: 13 }, (_, index) => index);

export default function UsersOverview({ setState }) {
    const { languageData, loading } = useLanguage("admin/users");
    const locale = useSelector(state => state.app.locale);
    const [requestOptions, abortRequest] = useRequestConfig();
    const [exportOptions, setExportOprions] = useState({});
    const [totalUsers, setTotalUsers] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [loadingUsers, setLoadingUsers] = useState(false);
    const [searchUsers, setSearchUsers] = useState(null);
    const [users, setUsers] = useState([]);
    // za testiralje
    // const [users, setUsers] = useState([
    //     {
    //         user_id: 1,
    //         username: "user1",
    //         email: "user1@example.com",
    //         plan: "1mjesec",
    //         alreadypaid: "50",
    //         paiddate: "2023-01-15",
    //         planvaliduntill: "2023-02-15",
    //         tobepaid: "0",
    //         refdate: "2023-01-01",
    //         referent_id: 0,
    //         reflink: "https://example.com/ref/user1",
    //       },
    //       {
    //         user_id: 2,
    //         username: "user1",
    //         email: "user1@example.com",
    //         plan: "3mjesec",
    //         alreadypaid: "100",
    //         paiddate: "2023-01-10",
    //         planvaliduntill: "2023-03-10",
    //         tobepaid: "0",
    //         refdate: "2023-01-02",
    //         referent_id: 1,
    //         reflink: "https://example.com/ref/user2",
    //       },
    // ]);

    useEffect(() => {
        setLoadingUsers(true);
        
        axios
            .get(
                `${process.env.API_HOST}/account/pogleusere/?page=${currentPage}`,
                requestOptions
            )
            .then(response => {
                if (response.status === 200) {
                    setUsers([...users, ...response.data.myusers]);

                    if (!totalUsers) {
                        setTotalUsers(response.data.total_users);
                    }
                }
            })
            .catch(error => errorHandler(error, setState))
            .finally(() => setLoadingUsers(false));
        
        return () => abortRequest();
    }, [currentPage]);

    const updateUser = (data, actionData) => {
        axios
            .post(
                `${process.env.API_HOST}/account/users/${actionData.id}/`,
                { 
                    ...data,
                    action: actionData.type
                },
                requestOptions
            )
            .then(response => {
                if (response.status === 200) {
                    switch (actionData.type) {
                        case "edit":
                            setUsers(users.map(user => user.user_id === actionData.id ? { ...user, ...data } : user));
                            break;

                        case "delete":
                            setUsers(users.filter(user => user.user_id !== actionData.id));
                            break;

                        default:
                            break;
                    }
                } 
            })
            .catch(error => errorHandler(error, setState));
    }

    const exportData = field => () => {
        setExportOprions(prevOptions => ({
            ...prevOptions,
            loading: true
        }));

        axios
            .get(
                `${process.env.API_HOST}/account/pogleusere/?page=-1`,
                requestOptions
            )
            .then(response => {
                if (response.status === 200) {
                    const data = response.data.myusers.map(user => user[field] ?? user);
                    const fileName = `${field}_${Date.now()}`;

                    if (field !== "all") {
                        const txtData = data.join("\n");
                        const blob = new Blob([txtData], { type: "text/plain" });
                        const link = document.createElement("a");
                        link.href = window.URL.createObjectURL(blob);
                        link.download = `${fileName}.txt`;
                        link.click();
                    } else {
                        const ws = XLSX.utils.json_to_sheet(data);
                        const wb = XLSX.utils.book_new();
                        XLSX.utils.book_append_sheet(wb, ws, "Sheet1");
                    
                        XLSX.writeFile(wb, `${fileName}.xlsx`);
                    }
                }
            })
            .catch(error => errorHandler(error, setState))
            .finally(() => setExportOprions(prevOptions => ({ ...prevOptions, loading: false })));
    } 

    const formatLastLogin = (last_updated) => {
        const now = new Date();
        const lastUpdated = new Date(last_updated);
        const diffInMilliseconds = now - lastUpdated;
        const diffInMinutes = Math.floor(diffInMilliseconds / (1000 * 60));
        const diffInHours = Math.floor(diffInMinutes / 60);
        const diffInDays = Math.floor(diffInHours / 24);
        const diffInWeeks = Math.floor(diffInDays / 7);
        const diffInMonths = Math.floor(diffInDays / 30);
        const diffInYears = Math.floor(diffInDays / 365);

        const rtf = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });

        if (diffInMinutes < 60) {
            return rtf.format(-diffInMinutes, "minute");
        } else if (diffInHours < 24) {
            return rtf.format(-diffInHours, "hour");
        } else if (diffInDays < 7) {
            return rtf.format(-diffInDays, "day");
        } else if (diffInWeeks < 4) {
            return rtf.format(-diffInWeeks, "week");
        } else if (diffInMonths < 12) {
            return rtf.format(-diffInMonths, "month");
        } else if (diffInYears < 1) {
            return rtf.format(-diffInYears, "year");
        } else {
            return rtf.format(-diffInYears, "year");
        }
    }

    return(
        (!loading && users.length) && (
            <>
                <div className="d-flex justify-content-between align-items-center pt-5 pb-3">
                    <h3 className="title m-0 p-0">
                        {languageData.table.title}
                        {" "}
                        {totalUsers && `(${totalUsers})`}
                    </h3>
                    <ButtonDropdown 
                        isOpen={exportOptions.isOpen}
                        toggle={() => setExportOprions(prevOptions => ({ 
                            ...prevOptions, 
                            isOpen: !prevOptions.isOpen 
                        }))}
                    >
                        {exportOptions.loading ? (
                            <SpinnerLoader
                                size="2.75em"
                                color="var(--secondary)"
                            />
                        ) : (
                            <DropdownToggle caret>
                                {languageData.exportOptions.toggle}
                            </DropdownToggle>
                        )}
                        <DropdownMenu className="dropdown-menu-caretless">
                            {Object.entries(languageData.exportOptions).map(([key, value], index) => {
                                if (index === 0) return;

                                return(
                                    <DropdownItem 
                                        key={key}
                                        onClick={exportData(key)}
                                    >
                                        {value}
                                    </DropdownItem>
                                )
                            })}
                        </DropdownMenu>
                    </ButtonDropdown>
                </div>
                <div className="d-flex justify-content-end">
                    <input
                        type="search"
                        className="w-100 text-center rounded-0"
                        placeholder={languageData.table.search.placeholder}
                        onChange={event => {
                            setLoadingUsers(true);

                            const searchText = event.target.value.trim();

                            const fetchLocal = () => searchUsers.filter(user => user.username.includes(searchText) || user.email.includes(searchText));

                            const fetchBackend = () => {
                                axios
                                    .get(
                                        `${process.env.API_HOST}/account/pogleusere/?q=${searchText}`,
                                        requestOptions
                                    )
                                    .then(response => {
                                        if (response.status === 200) {
                                            setSearchUsers(response.data.myusers);
                                        }
                                    })
                                    .catch(error => errorHandler(error, setState))
                                    .finally(() => setLoadingUsers(false));
                            }

                            if (searchText.length === 0) {
                                setSearchUsers(null);
                                setLoadingUsers(false);

                                return;
                            }

                            if (!searchUsers) {
                                return fetchBackend();
                            }

                            const localResults = fetchLocal();

                            if (!localResults.length) {
                                return fetchBackend();
                            }

                            setSearchUsers(localResults);
                            setLoadingUsers(false);
                        }}
                        style={{
                            height: "30px",
                            outline: "none",
                            border: "1px solid var(--border-color)",
                            borderBottom: "none",
                            color: "var(--text-secondary-color)",
                            backgroundColor: "transparent",
                        }}
                    />
                </div>
                <div className="table-area" style={{ overflowX: "scroll" }}>
                    <table className="table table-bordered mb-0 text-center fw-bold" style={{ overflowX: "scroll" }}>
                        <thead>
                            <tr>
                                <th className="border-start border-end">
                                    {languageData.table.columns.id}
                                </th>
                                <th className="border-start border-end">
                                    {languageData.table.columns.username}
                                </th>
                                <th className="border-start border-end">
                                    {languageData.table.columns.email}
                                </th>
                                <th className="border-start border-end">
                                    {languageData.table.columns.plan}
                                </th>
                                <th className="border-start border-end">
                                    {languageData.table.columns.paymentDate}
                                </th>
                                <th className="border-start border-end">
                                    {languageData.table.columns.planValidUntil}
                                </th>
                                <th className="border-start border-end">
                                    {languageData.table.columns.referralId}
                                </th>
                                <th className="border-start border-end">
                                    {languageData.table.columns.referralLink}
                                </th>
                                <th className="border-start border-end">
                                    {languageData.table.columns.referralDate}
                                </th>
                                <th className="border-start border-end">
                                    {languageData.table.columns.paidAmount}
                                </th>
                                <th className="border-start border-end">
                                    {languageData.table.columns.toBePaid}
                                </th>
                                <th className="border-start border-end">
                                    {languageData.table.columns.popustbool}
                                </th>
                                <th className="border-start border-end">
                                    {languageData.table.columns.lastLogin}
                                </th>
                                <th className="border-start border-end">
                                    {languageData.table.columns.actions}
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {(searchUsers ?? users).map((user, index) => (
                                <tr key={index}>
                                    <td>
                                        {user.user_id}
                                    </td>
                                    <td>
                                        {user.username}
                                    </td>
                                    <td>
                                        {user.email}
                                    </td>
                                    <td>
                                        {!user.plan ? languageData.table.columns.noPlan : user.plan}
                                    </td>
                                    <td>
                                        {user.paiddate ? format.date(user.paiddate, locale) : "/"}
                                    </td>
                                    <td>
                                        {user.planvaliduntill ? format.date(user.planvaliduntill, locale) : "/"}
                                    </td>
                                    <td>
                                        {user.referent_id ?? "/"}
                                    </td>
                                    <td>
                                        {user.reflink ?? "/"}
                                    </td>
                                    <td>
                                        {user.refdate ? format.date(user.refdate, locale) : "/"}
                                    </td>
                                    <td>
                                        {user.alreadypaid}
                                    </td>
                                    <td>
                                        {user.tobepaid}
                                    </td>
                                    <td>
                                        {languageData.table.columns.popustbools[user.popustbool]}
                                    </td>
                                    <td>
                                        {user.last_login ? formatLastLogin(user.last_login) : languageData.table.columns.notAvailable}
                                    </td>
                                    <td>
                                        {user.is_superuser ? (
                                            <BsGem />
                                        ) : (
                                            <ButtonGroup>
                                                <Button
                                                    tag="label"
                                                    color="primary"
                                                    className="text-white no-focus"
                                                    onClick={() => setState.modal({
                                                        path: "admin/users/edit",
                                                        form: [
                                                            {
                                                                label: "plan",
                                                                input: {
                                                                    type: "select",
                                                                    defaultValue: user.plan ?? 0,  
                                                                    childNodes: DURATIONS.map(duration => (
                                                                        <option key={duration}>
                                                                            {duration}
                                                                        </option>
                                                                    ))
                                                                }
                                                            },
                                                            {
                                                                label: "alreadypaid",
                                                                input: {
                                                                    type: "number",
                                                                    defaultValue: user.alreadypaid,
                                                                    autoComplete: "off",
                                                                    maxLength: 5
                                                                }
                                                            },
                                                            {
                                                                label: "popustbool",
                                                                input: {
                                                                    type: "checkbox",
                                                                    checked: user.popustbool
                                                                }
                                                            },
                                                            {
                                                                label: "reset_device_limit",
                                                                input: {
                                                                    type: "checkbox",
                                                                    checked: false
                                                                }
                                                            }
                                                        ],
                                                        action: updateUser,
                                                        actionData: {
                                                            id: user.user_id,
                                                            type: "edit"
                                                        },
                                                        actionButtonColor: "primary"
                                                })}
                                                >
                                                    <BsPencil />
                                                </Button>
                                                <Button
                                                    tag="label"
                                                    color="danger" 
                                                    className="text-white"
                                                    onClick={() => setState.modal({
                                                        path: "admin/users/delete",
                                                        action: updateUser,
                                                        actionData: {
                                                            id: user.user_id,
                                                            type: "delete"
                                                        },
                                                        actionButtonColor: "danger"
                                                })}>
                                                    <BsTrash />
                                                </Button>
                                            </ButtonGroup>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {loadingUsers ? (
                        <div class="d-flex justify-content-center w-100">
                            <SpinnerLoader size="button" color="primary" />
                        </div>
                    ) : !searchUsers && users.length < totalUsers && (
                        <Button
                            color="primary"
                            className="m-0 w-100 rounded-0 text-white no-focus"
                            onClick={() => setCurrentPage(prevPage => prevPage + 1)}
                        
                        >
                            {languageData.table.loadMoreButton}
                            {" "}
                            ({ totalUsers - users.length })
                        </Button>
                    )}
                </div>
            </>
        )
    );
}