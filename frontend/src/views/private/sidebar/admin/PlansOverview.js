import React, { useEffect, useState } from "react";
import axios, { useRequestConfig, errorHandler } from "../../../../axiosConfig";
import { useLanguage } from "../../../../reducers/app";

import {
    ButtonGroup,
    Button,
} from "reactstrap";

import { BsPlus, BsPencil, BsTrash } from "react-icons/bs";

const DURATIONS = Array.from({ length: 12 }, (_, index) => index + 1);

export default function PlansOverview({ setState }) {
    const { languageData, loading } = useLanguage("admin/plans");
    const [requestOptions, abortRequest] = useRequestConfig();
    const [plans, setPlans] = useState(null);
    // za testiralje
    // const [plans, setPlans] = useState([{
    //     id: 1, PriceId: "price_1PhzpOE14Z4Hk4V5wGt8TfNV", duration: 1, price: 9.99
    // }])

    useEffect(() => {
        axios
            .get(
                `${process.env.API_HOST}/plans/`,
                requestOptions
            )
            .then(response => {
                if (response.status === 200) {
                    setPlans(response.data.plans);
                }
            })
            .catch(error => errorHandler(error, setState));

        return () => abortRequest();
    }, []);

    const updatePlans = (data, actionData) => {
        axios
            .post(
                `${process.env.API_HOST}/account/plans/${actionData.id}/`, { 
                    ...data,
                    action: actionData.type
                },
                requestOptions
            )
            .then(response => {
                if (response.status === 200) {
                    switch (actionData.type) {
                        case "create":
                            setPlans([...plans, { ...data, id: response.data.plan_id }]);
                            break;

                        case "edit":
                            setPlans(plans.map(plan => plan.id === actionData.id ? { ...plan, ...data } : plan));
                            break;

                        case "delete":
                            setPlans(plans.filter(plan => plan.id !== actionData.id));
                            break;

                        default:
                            break;
                    }
                } 
            })
            .catch(error => errorHandler(error, setState));
    }

    return(
        (!loading && plans) && (
            <>
                <div className="d-flex justify-content-between align-items-center pt-5 pb-3">
                    <h3 className="title m-0 p-0">
                        {languageData.table.title}
                        {" "}
                        {`(${plans.length})`}
                    </h3>
                    <Button
                        color="secondary"
                        className="no-focus d-flex justify-content-between align-items-center text-white"
                        onClick={() => setState.modal({
                            path: "admin/plans/create",
                            form: [
                                {
                                    label: "PriceId",
                                    input: {
                                        type: "text",
                                        autoComplete: "off",
                                        maxLength: 256
                                    }
                                },
                                {
                                    label: "duration",
                                    input: {
                                        type: "select",
                                        defaultValue: DURATIONS[0],  
                                        childNodes: DURATIONS.map(duration => (
                                            <option key={duration}>
                                                {duration}
                                            </option>
                                        ))
                                    }
                                },
                                {
                                    label: "price",
                                    input: {
                                        type: "number",
                                        autoComplete: "off",
                                        maxLength: 5
                                    }
                                }
                            ],
                            action: updatePlans,
                            actionData: {
                                id: -1,
                                type: "create"
                            },
                            actionButtonColor: "primary"
                    })}>
                        <span>
                            {languageData.table.createPlanButton}
                        </span>
                        <BsPlus size={25} />
                    </Button>
                </div>
                <div className="table-area" style={{ overflowX: "scroll" }}>
                    <table className="table table-bordered text-center fw-bold">
                        <thead>
                            <tr>
                                <th className="border-start border-end">
                                    {languageData.table.id}
                                </th>
                                <th className="border-start border-end">
                                    {languageData.table.duration}
                                </th>
                                <th className="border-start border-end">
                                    {languageData.table.price} ($)
                                </th>
                                <th className="border-start border-end">
                                    {languageData.table.actions}
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {plans.map((plan, index) => (
                                <tr key={index}>
                                    <td>
                                        {plan.PriceId}
                                    </td>
                                    <td>
                                        {plan.duration}
                                    </td>
                                    <td>
                                        {plan.price}
                                    </td>
                                    <td>
                                        <ButtonGroup>
                                            <Button
                                                tag="label"
                                                color="primary"
                                                className="text-white no-focus"
                                                onClick={() => setState.modal({
                                                    path: "admin/plans/edit",
                                                    form: [
                                                        {
                                                            label: "PriceId",
                                                            input: {
                                                                defaultValue: plan.PriceId,
                                                                type: "text",
                                                                autoComplete: "off",
                                                                maxLength: 256
                                                            }
                                                        },
                                                        {
                                                            label: "duration",
                                                            input: {
                                                                type: "select",
                                                                defaultValue: plan.duration,  
                                                                childNodes: DURATIONS.map(duration => (
                                                                    <option key={duration}>
                                                                        {duration}
                                                                    </option>
                                                                ))
                                                            }
                                                        },
                                                        {
                                                            label: "price",
                                                            input: {
                                                                type: "number",
                                                                defaultValue: plan.price,
                                                                autoComplete: "off",
                                                                maxLength: 5
                                                            }
                                                        }
                                                    ],
                                                    action: updatePlans,
                                                    actionData: {
                                                        id: plan.id,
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
                                                    path: "admin/plans/delete",
                                                    action: updatePlans,
                                                    actionData: {
                                                        id: plan.id,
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
                </div>
            </>
        )
    );
}