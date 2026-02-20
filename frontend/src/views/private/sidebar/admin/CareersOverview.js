import React, { useEffect, useState } from "react";
import axios, { useRequestConfig, errorHandler } from "../../../../axiosConfig";
import { useSelector } from "react-redux";
import { useLanguage } from "../../../../reducers/app";
import format from "../../../../scripts/formatter";

import {
    ButtonGroup,
    Button,
} from "reactstrap";

import { BsPlus, BsPencil, BsTrash } from "react-icons/bs";

const LOCATIONS = [
    "Remote"
]

export default function CareersOverview({ setState }) {
    const { languageData, loading } = useLanguage("admin/careers");
    const locale = useSelector(state => state.app.locale);
    const [requestOptions, abortRequest] = useRequestConfig();
    const [positions, setPositions] = useState(null);
    // za testiralje
    // const [positions, setPositions] = useState([{
    //     applications: 0,
    //     title: "Marketing Manager Intern",
    //     description: "fdaskflksdaklfdsaklfasd",
    //     location: "Remote",
    //     deadline: "2024-02-29",
    //     body: "# fdaskldsa ## fdasfas"
    // }])

    useEffect(() => {
        axios
            .get(
                `${process.env.API_HOST}/career/positions/`, 
                requestOptions
            )
            .then(response => {
                if (response.status === 200) {
                    return setPositions(response.data.positions);
                }

                setPositions([]);
            })
            .catch(error => {
                if (error) {
                    if (error.response && error.response.status === 404) {
                        return setPositions([]);
                    }
                }

                errorHandler(error, setState);
            });

        return () => abortRequest();
    }, []);

    const updatePositions = (data, actionData) => {
        axios
            .post(
                `${process.env.API_HOST}/account/careers/${JSON.stringify(actionData)}/`, 
                data,
                requestOptions
            )
            .then(response => {
                if (response.status === 200) {
                    switch (actionData.type) {
                        case "create":
                            setPositions([...positions, { ...data }]);
                            break;

                        case "edit":
                            setPositions(positions.map(position => position.title === actionData.title ? { ...position, ...data } : position));
                            break;

                        case "delete":
                            setPositions(positions.filter(position => position.title !== actionData.title));
                            break;

                        default:
                            break;
                    }
                } 
            })
            .catch(error => errorHandler(error, setState));
    }

    return(
        (!loading && positions) && (
            <>
                <div className="d-flex justify-content-between align-items-center pt-5 pb-3">
                    <h3 className="title m-0 p-0">
                        {languageData.table.title}
                        {" "}
                        {`(${positions.length})`}
                    </h3>
                    <Button
                        color="secondary"
                        className="no-focus d-flex justify-content-between align-items-center text-white"
                        onClick={() => setState.modal({
                            type: "post",
                            safeClose: true,
                            path: "admin/careers/create",
                            form: [
                                {
                                    label: "title",
                                    input: {
                                        type: "text",
                                        autoComplete: "off"
                                    }
                                },
                                {
                                    label: "description",
                                    input: {
                                        type: "text",
                                        autoComplete: "off"
                                    }
                                },
                                {
                                    label: "location",
                                    input: {
                                        type: "select",
                                        defaultValue: LOCATIONS[0],  
                                        childNodes: LOCATIONS.map(location => (
                                            <option key={location}>
                                                {location}
                                            </option>
                                        ))
                                    }
                                },
                                {
                                    label: "deadline",
                                    input: {
                                        type: "date"
                                    }
                                },
                                {
                                    label: "body",
                                    input: {
                                        type: "textarea",
                                        onChangeInputType: "html",
                                        autoComplete: "off",
                                    }
                                }
                            ],
                            action: updatePositions,
                            actionData: {
                                type: "create"
                            },
                            actionButtonColor: "primary"
                    })}>
                        <span>
                            {languageData.table.createPositionButton}
                        </span>
                        <BsPlus size={25} />
                    </Button>
                </div>
                <div className="table-area" style={{ overflowX: "scroll" }}>
                    {positions.length ? (
                        <table className="table table-bordered text-center fw-bold">
                            <thead>
                                <tr>
                                    <th className="border-start border-end">
                                        {languageData.table.positionTitle}
                                    </th>
                                    <th className="border-start border-end">
                                        {languageData.table.positionLocation}
                                    </th>
                                    <th className="border-start border-end">
                                        {languageData.table.positionDeadline}
                                    </th>
                                    <th className="border-start border-end">
                                        {languageData.table.totalApplications}
                                    </th>
                                    <th className="border-start border-end">
                                        {languageData.table.actions}
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {positions.map((position, index) => (
                                    <tr key={index}>
                                        <td>
                                            {position.title}
                                        </td>
                                        <td>
                                            {position.location}
                                        </td>
                                        <td
                                            {...(new Date(position.deadline) < new Date() && {
                                                style: { 
                                                    color: "var(--default) !important",
                                                    backgroundColor: "var(--danger) !important" 
                                                }
                                            })}
                                        >
                                            {format.date(position.deadline, locale)}
                                        </td>
                                        <td>
                                            {position.applications}
                                        </td>
                                        <td>
                                            <ButtonGroup>
                                                <Button
                                                    tag="label"
                                                    color="primary"
                                                    className="text-white no-focus"
                                                    onClick={() => setState.modal({
                                                        type: "post",
                                                        safeClose: true,
                                                        path: "admin/careers/edit",
                                                        form: [
                                                            {
                                                                label: "title",
                                                                input: {
                                                                    type: "text",
                                                                    defaultValue: position.title,
                                                                    autoComplete: "off"
                                                                }
                                                            },
                                                            {
                                                                label: "description",
                                                                input: {
                                                                    type: "text",
                                                                    defaultValue: position.description,
                                                                    autoComplete: "off"
                                                                }
                                                            },
                                                            {
                                                                label: "location",
                                                                input: {
                                                                    type: "select",
                                                                    defaultValue: position.location,    
                                                                    childNodes: LOCATIONS.map(location => (
                                                                        <option key={location}>
                                                                            {location}
                                                                        </option>
                                                                    ))
                                                                }
                                                            },
                                                            {
                                                                label: "deadline",
                                                                input: {
                                                                    type: "date",
                                                                    defaultValue: position.deadline
                                                                }
                                                            },
                                                            {
                                                                label: "body",
                                                                input: {
                                                                    type: "textarea",
                                                                    defaultValue: position.body,
                                                                    onChangeInputType: "html",
                                                                    autoComplete: "off",
                                                                }
                                                            }
                                                        ],
                                                        action: updatePositions,
                                                        actionData: {
                                                            title: position.title,
                                                            applications: position.applications,
                                                            type: "edit"
                                                        },
                                                        actionButtonColor: "primary"
                                                })}>
                                                    <BsPencil />
                                                </Button>
                                                <Button
                                                    tag="label"
                                                    color="danger"
                                                    className="text-white"
                                                    onClick={() => setState.modal({
                                                        path: "admin/careers/delete",
                                                        action: updatePositions,
                                                        actionData: {
                                                            title: position.title,
                                                            type: "delete"
                                                        },
                                                        actionButtonColor: "danger"
                                                })}>
                                                    <BsTrash />
                                                </Button>
                                            </ButtonGroup>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                        <div class="d-flex justify-content-center align-items-center pb-5">
                            <h3 className="mt-5 pt-5">
                                {languageData.table.noPositions}
                            </h3>
                        </div>
                    )}
                </div>
            </>
        )
    );
}