
// 1. Получение элементов HTML-страницы

const form = document.getElementById("expert-form");
const vehicles = document.getElementById("vehicles");
const damage = document.getElementById("damage");

const result = document.getElementById("result");
const resultTitle = document.getElementById("result-title");
const resultDescription = document.getElementById("result-description");

const limitBlock = document.getElementById("limit-block");
const resultLimit = document.getElementById("result-limit");

const checkResults = document.getElementById("check-results");
const checksHeading = checkResults.previousElementSibling;
const exampleButton = document.getElementById("example-button");


// 2. Создание дополнительных элементов заключения

const reasonsSection = document.createElement("section");
resultDescription.after(reasonsSection);

const checksSummary = document.createElement("p");
checksSummary.style.fontWeight = "600";
checkResults.before(checksSummary);


// 3. Вспомогательные функции

function getAnswer(name) {

    const selected = form.querySelector(
        `input[name="${name}"]:checked`
    );

    return selected ? selected.value === "yes" : null;
}

function formatMoney(amount) {

    return amount.toLocaleString("ru-RU", {
        maximumFractionDigits: 2
    }) + " ₽";
}

function hideResult() {
    result.hidden = true;
}


// 4. Проверка корректности исходных данных

form.noValidate = true;

function validateData() {

    vehicles.setCustomValidity("");
    damage.setCustomValidity("");

    const vehicleCount = vehicles.valueAsNumber;
    const damageAmount = damage.valueAsNumber;

    // Проверка количества транспортных средств

    if (vehicles.value !== "" &&
        (!Number.isSafeInteger(vehicleCount) || vehicleCount < 1)) {

        vehicles.setCustomValidity(
            "Введите целое положительное число."
        );
    }

    // Проверка суммы ущерба в тысячах рублей

    if (damage.value !== "" &&
        (!Number.isFinite(damageAmount) ||
         damageAmount < 0 ||
         !Number.isSafeInteger(Math.round(damageAmount * 1000)))) {

        damage.setCustomValidity(
            "Введите корректную неотрицательную сумму ущерба."
        );

    } else if (damage.validity.stepMismatch) {

        damage.setCustomValidity(
            "Введите сумму в тысячах рублей с точностью до одного знака после запятой."
        );
    }

    return form.reportValidity();
}


// 5. Получение исходных данных

function readData() {

    return {
        vehicles: vehicles.valueAsNumber,
        harmOk: getAnswer("harm"),
        insurance: getAnswer("insurance"),
        disagreement: getAnswer("disagreement"),
        photo: getAnswer("photo"),

        // Перевод суммы из тысяч рублей в рубли
        damage: Math.round(damage.valueAsNumber * 1000)
    };
}


// 6. Формирование основного экспертного заключения

function evaluate(data) {

    function conclusion(status, limit = null) {

        const titles = {
            success: "Оформление европротокола целесообразно",
            warning: "Оформление европротокола нецелесообразно",
            danger: "Оформление европротокола невозможно"
        };

        return {
            status,
            title: titles[status],
            limit
        };
    }


    // Критерий 1. Количество транспортных средств

    if (data.vehicles !== 2) {
        return conclusion("danger");
    }


    // Критерий 2. Отсутствие пострадавших
    // и повреждений иного имущества

    if (!data.harmOk) {
        return conclusion("danger");
    }


    // Критерий 3. Наличие ОСАГО

    if (!data.insurance) {
        return conclusion("danger");
    }


    // Критерий 4. Наличие разногласий

    if (data.disagreement) {

        // Критерий 5. Надлежащая фотофиксация

        if (!data.photo) {
            return conclusion("danger");
        }

        // Критерий 6. Сравнение ущерба с лимитом 200 000 руб.

        if (data.damage <= 200000) {
            return conclusion("success", 200000);
        } else {
            return conclusion("warning", 200000);
        }
    }


    // Разногласия отсутствуют, фотофиксация выполнена

    if (data.photo) {

        // Сравнение ущерба с лимитом 400 000 руб.

        if (data.damage <= 400000) {
            return conclusion("success", 400000);
        } else {
            return conclusion("warning", 400000);
        }
    }


    // Разногласия и фотофиксация отсутствуют
    // Сравнение ущерба с лимитом 100 000 руб.

    if (data.damage <= 100000) {
        return conclusion("success", 100000);
    } else {
        return conclusion("warning", 100000);
    }
}


// 7. Дополнительная проверка всех экспертных критериев

function diagnose(data) {

    const rows = [];

    // Нормативные основания

    const lawA =
        "Подп. «а» п. 1 ст. 11.1 Федерального закона № 40-ФЗ.";

    const lawB =
        "Подп. «б» п. 1 ст. 11.1 Федерального закона № 40-ФЗ.";

    const lawPhoto =
        "Подп. «в» п. 1 и п. 6 ст. 11.1 Федерального закона № 40-ФЗ.";

    const law100 =
        "П. 4 ст. 11.1 Федерального закона № 40-ФЗ.";

    const lawOther =
        "П. 6 ст. 11.1 Федерального закона № 40-ФЗ.";


    // Сохранение результата экспертной проверки

    function add(name, status, description, law, reason = "") {

        rows.push({
            name,
            status,
            description,
            law,
            reason
        });
    }


    // Проверка 1. Количество транспортных средств

    if (data.vehicles === 2) {

        add(
            "Количество транспортных средств",
            "pass",
            "В ДТП участвовали два транспортных средства.",
            lawB
        );

    } else {

        add(
            "Количество транспортных средств",
            "fail",
            `Количество транспортных средств: ${data.vehicles}. Необходимо наличие двух столкнувшихся транспортных средств.`,
            lawB,
            "Несоответствие количества транспортных средств"
        );
    }


    // Проверка 2. Причиненный вред

    if (data.harmOk) {

        add(
            "Причиненный вред",
            "pass",
            "Пострадавшие люди и повреждения иного имущества отсутствуют.",
            lawA
        );

    } else {

        add(
            "Причиненный вред",
            "fail",
            "Имеются пострадавшие люди и/или повреждено иное имущество. Вред должен быть причинен только участвовавшим в ДТП транспортным средствам.",
            lawA,
            "Не соблюдены требования к причиненному вреду"
        );
    }


    // Проверка 3. Наличие ОСАГО

    if (data.insurance) {

        add(
            "Страхование ОСАГО",
            "pass",
            "У обоих владельцев имеются действующие полисы ОСАГО.",
            lawB
        );

    } else {

        add(
            "Страхование ОСАГО",
            "fail",
            "Отсутствует действующий полис ОСАГО у одного или обоих владельцев транспортных средств.",
            lawB,
            "Отсутствие необходимого полиса ОСАГО"
        );
    }


    // Проверка 4. Наличие разногласий

    if (!data.disagreement) {

        add(
            "Наличие разногласий",
            "pass",
            "Разногласия между участниками ДТП отсутствуют.",
            lawPhoto
        );

    } else if (data.photo) {

        add(
            "Наличие разногласий",
            "pass",
            "Разногласия имеются, но необходимая фотофиксация выполнена.",
            lawPhoto
        );

    } else {

        add(
            "Наличие разногласий",
            "info",
            "Разногласия имеются. Необходима надлежащая фотофиксация.",
            lawPhoto
        );
    }


    // Проверка 5. Фотофиксация

    if (data.photo) {

        add(
            "Фотофиксация",
            "pass",
            "Надлежащая фотофиксация выполнена.",
            lawPhoto
        );

    } else if (data.disagreement) {

        add(
            "Фотофиксация",
            "fail",
            "При наличии разногласий требуется надлежащая фотофиксация.",
            lawPhoto,
            "Отсутствие обязательной фотофиксации"
        );

    } else {

        add(
            "Фотофиксация",
            "pass",
            "Фотофиксация отсутствует, но при отсутствии разногласий это допустимо.",
            law100
        );
    }


    // Проверка 6. Размер предполагаемого ущерба

    const basicConditions =
        data.vehicles === 2 &&
        data.harmOk &&
        data.insurance;


    // Проверка соответствия ущерба конкретному лимиту

    function checkDamage(limit, law) {

        if (!basicConditions) {

            const comparison = data.damage <= limit
                ? "не превышает"
                : "превышает";

            add(
                "Размер ущерба",
                "conditional",
                `При соблюдении остальных обязательных условий ущерб ${formatMoney(data.damage)} ${comparison} лимит ${formatMoney(limit)}. Сейчас лимит неприменим.`,
                law
            );

        } else if (data.damage <= limit) {

            add(
                "Размер ущерба",
                "pass",
                `Предполагаемый ущерб ${formatMoney(data.damage)} не превышает лимит ${formatMoney(limit)}.`,
                law
            );

        } else {

            add(
                "Размер ущерба",
                "fail",
                `Предполагаемый ущерб ${formatMoney(data.damage)} превышает лимит ${formatMoney(limit)}. Возможно неполное возмещение ущерба.`,
                law,
                "Превышение лимита страхового возмещения"
            );
        }
    }


    // Определение применимости проверки ущерба

    if (data.disagreement && !data.photo) {

        add(
            "Размер ущерба",
            "na",
            "Лимит не применяется из-за наличия разногласий при отсутствии надлежащей фотофиксации.",
            lawPhoto
        );

    } else if (data.disagreement) {

        checkDamage(200000, lawOther);

    } else if (data.photo) {

        checkDamage(400000, lawOther);

    } else {

        checkDamage(100000, law100);
    }

    return rows;
}


// 8. Формирование перечня причин отрицательного заключения

function showReasons(rows, status) {

    reasonsSection.replaceChildren();

    const failed = rows.filter(
        row => row.status === "fail"
    );

    reasonsSection.hidden = failed.length === 0;

    if (failed.length === 0) {
        return;
    }

    const heading = document.createElement("h3");

    heading.textContent = status === "danger"
        ? "Причины невозможности оформления"
        : "Причины нецелесообразности оформления";

    reasonsSection.appendChild(heading);


    // Отображение каждой выявленной причины

    failed.forEach(function (row) {

        const block = document.createElement("div");

        block.style.borderLeft = status === "danger"
            ? "3px solid var(--danger)"
            : "3px solid var(--warning)";

        block.style.padding = "10px 16px";
        block.style.marginBottom = "18px";

        const title = document.createElement("strong");
        title.textContent = row.reason;

        const description = document.createElement("p");
        description.textContent = row.description;
        description.style.margin = "6px 0";

        const law = document.createElement("small");
        law.textContent = row.law;
        law.style.color = "var(--muted)";

        block.append(title, description, law);
        reasonsSection.appendChild(block);
    });
}


// 9. Отображение результатов экспертных проверок

function showChecks(rows) {

    checkResults.replaceChildren();

    const failedCount = rows.filter(
        row => row.status === "fail"
    ).length;

    checksSummary.textContent =
        `Рассмотрено ${rows.length} из 6 критериев. ` +
        `Количество выявленных несоответствий: ${failedCount}.`;

    const statusLabels = {
        pass: "✓ Соответствует требованиям",
        fail: "✕ Не соответствует требованиям",
        info: "• Учтено",
        conditional: "• Условная оценка",
        na: "— Не применимо"
    };

    const statusColors = {
        pass: "var(--success)",
        fail: "var(--danger)",
        info: "var(--primary)",
        conditional: "var(--warning)",
        na: "var(--muted)"
    };

    rows.forEach(function (row) {

        const item = document.createElement("li");

        const title = document.createElement("strong");
        title.textContent = row.name + " — ";

        const status = document.createElement("span");
        status.textContent = statusLabels[row.status];
        status.style.color = statusColors[row.status];
        status.style.fontWeight = "600";

        const description = document.createElement("p");
        description.textContent = row.description;
        description.style.margin = "5px 0 0";

        item.append(title, status, description);
        checkResults.appendChild(item);
    });
}


// 10. Вывод итогового экспертного заключения

function showResult(conclusion, rows) {

    result.classList.remove("success", "warning", "danger");
    result.classList.add(conclusion.status);

    resultTitle.textContent = conclusion.title;


    // Формирование пояснения

    if (conclusion.description) {

        resultDescription.textContent = conclusion.description;

    } else if (conclusion.status === "success") {

        resultDescription.textContent =
            "Все шесть экспертных критериев рассмотрены. Несоответствий не выявлено. Предполагаемый ущерб укладывается в применимый лимит.";

    } else if (conclusion.status === "warning") {

        resultDescription.textContent =
            "Оформление европротокола возможно, однако нецелесообразно из-за риска неполного возмещения ущерба.";

    } else {

        resultDescription.textContent =
            "По введенным данным обязательные требования к оформлению европротокола не соблюдены.";
    }


    // Отображение применимого лимита

    if (conclusion.limit !== null) {

        resultLimit.textContent = formatMoney(conclusion.limit);
        limitBlock.hidden = false;

    } else {

        limitBlock.hidden = true;
    }


    // Вывод причин и результатов проверок

    showReasons(rows, conclusion.status);
    showChecks(rows);

    const hasChecks = rows.length > 0;

    checksHeading.hidden = !hasChecks;
    checksSummary.hidden = !hasChecks;
    checkResults.hidden = !hasChecks;

    result.hidden = false;
}


// 11. Обработка кнопки получения заключения

form.addEventListener("submit", function (event) {

    event.preventDefault();

    if (!validateData()) {

        showResult({
            status: "warning",
            title: "Проверьте исходные данные",
            description:
                "Необходимо заполнить или исправить исходные данные.",
            limit: null
        }, []);

        return;
    }

    const data = readData();
    const conclusion = evaluate(data);
    const diagnostics = diagnose(data);

    showResult(conclusion, diagnostics);

    result.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
});


// 12. Обработка кнопки очистки полей

form.addEventListener("reset", function () {

    vehicles.setCustomValidity("");
    damage.setCustomValidity("");

    hideResult();
});


// 13. Обработка кнопки заполнения примера

exampleButton.addEventListener("click", function () {

    vehicles.value = 2;
    damage.value = 150;

    // Отсутствие пострадавших и повреждений иного имущества

    form.querySelector(
        'input[name="harm"][value="yes"]'
    ).checked = true;

    form.querySelector(
        'input[name="insurance"][value="yes"]'
    ).checked = true;

    form.querySelector(
        'input[name="disagreement"][value="no"]'
    ).checked = true;

    form.querySelector(
        'input[name="photo"][value="yes"]'
    ).checked = true;

    vehicles.setCustomValidity("");
    damage.setCustomValidity("");

    hideResult();
});


// 14. Скрытие предыдущего заключения
// при изменении исходных данных

form.addEventListener("input", function () {

    vehicles.setCustomValidity("");
    damage.setCustomValidity("");

    hideResult();
});
